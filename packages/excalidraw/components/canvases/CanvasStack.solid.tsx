/** @jsxImportSource solid-js */

import { createMemo, Show } from "solid-js";

import { InteractiveCanvasView } from "./InteractiveCanvas.solid";
import { NewElementCanvasView } from "./NewElementCanvas.solid";
import { StaticCanvasView } from "./StaticCanvas.solid";
import { equalInteractiveCanvasProps } from "./interactiveCanvasProps";
import { equalStaticCanvasProps } from "./staticCanvasProps";

import type { InteractiveCanvasProps } from "./interactiveCanvasProps";
import type { StaticCanvasProps } from "./staticCanvasProps";
import type { Accessor } from "solid-js";

export type CanvasStackInputs = {
  interactiveCanvas: InteractiveCanvasProps;
  staticCanvas: StaticCanvasProps;
  previewCanvas: Parameters<typeof NewElementCanvasView>[0] | null;
};

type Props = {
  interactiveCanvas: InteractiveCanvasProps;
  readRenderInputs: Accessor<CanvasStackInputs | null>;
};

export function CanvasStackView(props: Props) {
  const { readRenderInputs } = props;
  const interactiveCanvas = createMemo(
    () => props.interactiveCanvas,
    undefined,
    {
      equals: equalInteractiveCanvasProps,
    },
  );
  const interactiveDrawInputs = createMemo(
    () => readRenderInputs()?.interactiveCanvas ?? null,
    null,
    {
      equals: (previous, next) =>
        previous && next
          ? equalInteractiveCanvasProps(previous, next)
          : previous === next,
    },
  );
  const staticCanvas = createMemo(
    () => readRenderInputs()?.staticCanvas ?? null,
    null,
    {
      equals: (previous, next) =>
        previous && next
          ? equalStaticCanvasProps(previous, next)
          : previous === next,
    },
  );

  return (
    <>
      <Show when={staticCanvas()}>
        {(read) => <StaticCanvasView {...read()} />}
      </Show>
      <Show when={readRenderInputs()?.previewCanvas}>
        {(read) => <NewElementCanvasView {...read()} />}
      </Show>
      <InteractiveCanvasView
        {...interactiveCanvas()}
        readRenderInputs={interactiveDrawInputs}
      />
    </>
  );
}
