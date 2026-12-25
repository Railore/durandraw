/** @jsxImportSource solid-js */

import clsx from "clsx";

import { actionIconPaths } from "./actionIconPaths";

import type { JSX } from "solid-js";

export function SolidToolButton(props: {
  label: string;
  icon?: keyof typeof actionIconPaths;
  size?: string;
  class?: string;
  style?: JSX.CSSProperties;
  testId?: string;
  disabled?: boolean;
  shortcut?: string;
  hidden?: boolean;
  visible?: boolean;
  title?: string;
  children?: JSX.Element;
  onClick: (event: MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      class={clsx(
        "ToolIcon_type_button",
        `ToolIcon_size_${props.size || "medium"}`,
        props.class,
        props.visible !== false && !props.hidden
          ? "ToolIcon_type_button--show"
          : "ToolIcon_type_button--hide",
        { ToolIcon: !props.hidden },
      )}
      style={props.style}
      hidden={props.hidden}
      title={props.title}
      aria-label={props.label}
      aria-keyshortcuts={props.shortcut}
      data-testid={props.testId}
      disabled={props.disabled}
      onClick={(event) => props.onClick(event)}
    >
      {props.icon && (
        <div
          class="ToolIcon__icon"
          aria-hidden="true"
          aria-disabled={!!props.disabled}
        >
          <svg
            aria-hidden="true"
            role="img"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d={actionIconPaths[props.icon]} stroke-width="1.25" />
          </svg>
        </div>
      )}
      {props.children}
    </button>
  );
}
