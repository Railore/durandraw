/** @jsxImportSource solid-js */

import { createEffect } from "solid-js";

import { renderNewElementScene } from "../../renderer/renderNewElementScene";

import type { NewElementSceneRenderConfig } from "../../scene/types";

type Props = Omit<NewElementSceneRenderConfig, "canvas"> & {
  /** A tool dragged from the toolbar is shown translucently until dropped. */
  opacity?: number;
};

export function NewElementCanvasView(props: Props) {
  let canvas!: HTMLCanvasElement;

  createEffect(() => {
    renderNewElementScene(
      { ...props, canvas },
      canvas.ownerDocument.defaultView?.EXCALIDRAW_THROTTLE_RENDER === true,
    );
  });

  return (
    <canvas
      class="excalidraw__canvas"
      style={{
        width: `${props.appState.width}px`,
        height: `${props.appState.height}px`,
        opacity: props.opacity,
      }}
      width={props.appState.width * props.scale}
      height={props.appState.height * props.scale}
      ref={canvas}
    />
  );
}
