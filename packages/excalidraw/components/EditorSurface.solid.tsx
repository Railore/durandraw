/** @jsxImportSource solid-js */

import { createMemo, createRenderEffect, onCleanup, onMount } from "solid-js";

import { ZEN_MODE_TRANSITION_DURATION } from "@excalidraw/common";

import { RIGHT_SIDEBAR_WIDTH } from "./App.viewport";

export type EditorSurfaceViewProps = {
  container: HTMLDivElement;
  className: string;
  uiPointerEvents: string;
  setContainer: (container: HTMLDivElement | null) => void;
};

export function EditorSurfaceView(props: EditorSurfaceViewProps) {
  const { container } = props;
  const className = createMemo(() => props.className);
  const pointerEvents = createMemo(() => props.uiPointerEvents);

  container.translate = false;
  container.tabIndex = 0;
  container.style.setProperty(
    "--right-sidebar-width",
    `${RIGHT_SIDEBAR_WIDTH}px`,
  );
  container.style.setProperty(
    "--zen-mode-transition-duration",
    `${ZEN_MODE_TRANSITION_DURATION}ms`,
  );
  // The editor also toggles a theme class during commit. Leave it in place
  // on renders where the declarative classes haven't changed.
  createRenderEffect(() => {
    container.className = className();
  });
  createRenderEffect(() => {
    container.style.setProperty("--ui-pointerEvents", pointerEvents());
  });

  onMount(() => {
    const setContainer = props.setContainer;
    setContainer(container);
    onCleanup(() => setContainer(null));
  });

  return container;
}
