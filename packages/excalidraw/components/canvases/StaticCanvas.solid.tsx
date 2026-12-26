/** @jsxImportSource solid-js */

import { createEffect, createMemo, onCleanup } from "solid-js";

import { isShallowEqual } from "@excalidraw/common";

import { StaticCanvasController } from "./StaticCanvasController";

import type { RemoteTransforms } from "../../remoteTransforms";
import type { StaticSceneRenderConfig } from "../../scene/types";

export function StaticCanvasView(
  props: StaticSceneRenderConfig & { remoteTransforms: RemoteTransforms },
) {
  let wrapper!: HTMLDivElement;

  const controller = new StaticCanvasController(
    () =>
      wrapper.ownerDocument.defaultView?.EXCALIDRAW_THROTTLE_RENDER === true,
  );
  const remoteTransforms = createMemo(() => props.remoteTransforms);
  const dimensions = createMemo(
    () => ({
      canvas: props.canvas,
      width: props.appState.width,
      height: props.appState.height,
      scale: props.scale,
    }),
    undefined,
    { equals: (previous, next) => isShallowEqual(previous, next) },
  );

  onCleanup(() => controller.cancelAnimation());
  createEffect(() => onCleanup(controller.subscribe(remoteTransforms())));
  createEffect(() => {
    const { canvas, width, height, scale } = dimensions();
    controller.resize(canvas, width, height, scale);
  });
  createEffect(() => controller.update(wrapper, props));

  return <div class="excalidraw__canvas-wrapper" ref={wrapper} />;
}
