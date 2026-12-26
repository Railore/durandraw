import { useEffect, useState } from "react";
import { createSignal } from "solid-js";

import { mountSolidView } from "../mountSolidView";

import { CanvasStackView } from "./CanvasStack.solid";

import type { CanvasStackInputs } from "./CanvasStack.solid";

const StackView = mountSolidView(CanvasStackView);

export function CanvasStack(props: CanvasStackInputs) {
  const [[readRenderInputs, publishRenderInputs]] = useState(() =>
    createSignal<CanvasStackInputs | null>(null),
  );

  // The interactive canvas attaches in layout, before the editor mounts.
  // Drawing uses the passive phase so it sees the completed editor commit.
  useEffect(() => {
    publishRenderInputs(props);
  }, [props, publishRenderInputs]);

  return (
    <StackView
      interactiveCanvas={props.interactiveCanvas}
      readRenderInputs={readRenderInputs}
    />
  );
}
