/** @jsxImportSource solid-js */

import { createEffect, createMemo, onCleanup, onMount } from "solid-js";

import { createTranslation } from "../createTranslation";

import { InteractiveCanvasController } from "./InteractiveCanvasController";

import type { InteractiveCanvasRenderInputs } from "./InteractiveCanvasController";
import type { InteractiveCanvasAppState } from "../../types";
import type { Accessor } from "solid-js";

export type InteractiveCanvasViewProps = {
  appState: Pick<
    InteractiveCanvasAppState,
    "width" | "height" | "viewModeEnabled"
  >;
  scale: number;
  containerRef: { current: HTMLDivElement | null };
  readRenderInputs: Accessor<InteractiveCanvasRenderInputs | null>;
  handleCanvasRef: (canvas: HTMLCanvasElement | null) => void;
  onContextMenu: (event: MouseEvent) => void;
  onClick: (event: MouseEvent) => void;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void;
  onPointerUp: (event: PointerEvent) => void;
  onPointerCancel: (event: PointerEvent) => void;
  onTouchMove: () => void;
  onDoubleClick: (event: MouseEvent) => void;
};

export function InteractiveCanvasView(props: InteractiveCanvasViewProps) {
  let canvas!: HTMLCanvasElement;
  const translate = createTranslation();
  const controller = new InteractiveCanvasController();
  const { readRenderInputs, containerRef } = props;
  const app = createMemo(() => readRenderInputs()?.app);

  onCleanup(() => controller.cancelAnimation());
  createEffect(() => {
    const activeApp = app();
    if (activeApp) {
      onCleanup(controller.subscribe(activeApp));
    }
  });
  createEffect(() => {
    const inputs = readRenderInputs();
    if (inputs) {
      controller.update(containerRef.current, inputs);
    }
  });

  onMount(() => {
    const handleRef = props.handleCanvasRef;
    handleRef(canvas);
    onCleanup(() => handleRef(null));
  });

  return (
    <canvas
      class="excalidraw__canvas interactive"
      // The editor updates the cursor imperatively.
      style={{
        width: `${props.appState.width}px`,
        height: `${props.appState.height}px`,
      }}
      width={props.appState.width * props.scale}
      height={props.appState.height * props.scale}
      ref={canvas}
      on:contextmenu={(event) => props.onContextMenu(event)}
      on:click={(event) => props.onClick(event)}
      on:pointerdown={(event) => props.onPointerDown(event)}
      on:pointermove={(event) => props.onPointerMove(event)}
      on:pointerup={(event) => props.onPointerUp(event)}
      on:pointercancel={(event) => props.onPointerCancel(event)}
      on:touchmove={() => props.onTouchMove()}
      on:dblclick={(event) => {
        if (!props.appState.viewModeEnabled) {
          props.onDoubleClick(event);
        }
      }}
    >
      {translate()("labels.drawingCanvas")}
    </canvas>
  );
}
