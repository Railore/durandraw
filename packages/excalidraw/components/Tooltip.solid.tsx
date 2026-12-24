/** @jsxImportSource solid-js */
import { onCleanup } from "solid-js";

import { hideTooltip, showTooltip } from "./Tooltip";

import type { JSX } from "solid-js";

export function SolidTooltip(props: {
  label: string;
  class?: string;
  delay?: boolean;
  children: JSX.Element;
  style?: JSX.CSSProperties;
}) {
  let hovering = false;

  const handlePointerEnter: JSX.EventHandler<HTMLDivElement, PointerEvent> = (
    event,
  ) => {
    hovering = true;
    showTooltip(event.currentTarget, props.label, {
      long: false,
      delay: props.delay ?? false,
    });
  };

  const leave = () => {
    if (hovering) {
      hovering = false;
      hideTooltip();
    }
  };
  onCleanup(leave);

  return (
    <div
      class={`excalidraw-tooltip-wrapper${props.class ? ` ${props.class}` : ""}`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={leave}
      style={props.style}
    >
      {props.children}
    </div>
  );
}
