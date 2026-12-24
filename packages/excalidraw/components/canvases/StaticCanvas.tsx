import React, { useEffect, useRef } from "react";

import { isShallowEqual } from "@excalidraw/common";

import type { Merge } from "@excalidraw/common/utility-types";

import { isRenderThrottlingEnabled } from "../../reactUtils";

import { StaticCanvasController } from "./StaticCanvasController";

import type { RemoteTransforms } from "../../remoteTransforms";
import type { Renderer } from "../../scene/Renderer";
import type { StaticSceneRenderConfig } from "../../scene/types";
import type { AppState, StaticCanvasAppState } from "../../types";

type StaticCanvasProps = Merge<
  StaticSceneRenderConfig,
  {
    canvasNonce: string;
    selectionNonce: number | undefined;
    remoteTransforms: RemoteTransforms;
    renderer: Renderer;
  }
>;

const StaticCanvas = (props: StaticCanvasProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<StaticCanvasController | null>(null);
  if (controllerRef.current === null) {
    controllerRef.current = new StaticCanvasController(
      isRenderThrottlingEnabled,
    );
  }
  const controller = controllerRef.current;

  useEffect(() => () => controller.cancelAnimation(), [controller]);

  const { canvas, remoteTransforms, scale } = props;
  const { width, height } = props.appState;
  useEffect(() => {
    return controller.subscribe(remoteTransforms);
  }, [remoteTransforms, controller]);

  useEffect(() => {
    controller.resize(canvas, width, height, scale);
  }, [height, width, canvas, scale, controller]);

  useEffect(() => {
    controller.update(wrapperRef.current, props);
  });

  return <div className="excalidraw__canvas-wrapper" ref={wrapperRef} />;
};

const getRelevantAppStateProps = (appState: AppState): StaticCanvasAppState => {
  const relevantAppStateProps = {
    zoom: appState.zoom,
    scrollX: appState.scrollX,
    scrollY: appState.scrollY,
    width: appState.width,
    height: appState.height,
    viewModeEnabled: appState.viewModeEnabled,
    openDialog: appState.openDialog,
    hoveredElementIds: appState.hoveredElementIds,
    offsetLeft: appState.offsetLeft,
    offsetTop: appState.offsetTop,
    theme: appState.theme,
    shouldCacheIgnoreZoom: appState.shouldCacheIgnoreZoom,
    viewBackgroundColor: appState.viewBackgroundColor,
    exportScale: appState.exportScale,
    selectedElementsAreBeingDragged: appState.selectedElementsAreBeingDragged,
    gridSize: appState.gridSize,
    gridStep: appState.gridStep,
    frameRendering: appState.frameRendering,
    selectedElementIds: appState.selectedElementIds,
    frameToHighlight: appState.frameToHighlight,
    editingGroupId: appState.editingGroupId,
    currentHoveredFontFamily: appState.currentHoveredFontFamily,
    croppingElementId: appState.croppingElementId,
  };

  return relevantAppStateProps;
};

const areEqual = (
  prevProps: StaticCanvasProps,
  nextProps: StaticCanvasProps,
) => {
  if (
    prevProps.canvasNonce !== nextProps.canvasNonce ||
    prevProps.scale !== nextProps.scale ||
    // we need to memoize on elementsMap because they may have renewed
    // even if canvasNonce didn't change (e.g. we filter elements out based
    // on appState)
    prevProps.elementsMap !== nextProps.elementsMap ||
    prevProps.visibleElements !== nextProps.visibleElements
  ) {
    return false;
  }

  return (
    isShallowEqual(
      // asserting AppState because we're being passed the whole AppState
      // but resolve to only the StaticCanvas-relevant props
      getRelevantAppStateProps(prevProps.appState as AppState),
      getRelevantAppStateProps(nextProps.appState as AppState),
    ) && isShallowEqual(prevProps.renderConfig, nextProps.renderConfig)
  );
};

export default React.memo(StaticCanvas, areEqual);
