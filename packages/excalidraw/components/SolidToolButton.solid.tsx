/** @jsxImportSource solid-js */

import clsx from "clsx";

import { actionIconPaths } from "./actionIconPaths";

import type { JSX } from "solid-js";

type IconName = keyof typeof actionIconPaths;

const pathsForIcon = (name: IconName) => {
  const paths = actionIconPaths[name];
  return typeof paths === "string" ? [paths] : paths;
};

const iconSize = (name: IconName) => {
  switch (name) {
    case "done":
      return 512;
    case "lineEditor":
    case "crop":
    case "polygon":
    case "minimap":
      return 24;
    default:
      return 20;
  }
};

export function SolidToolButton(props: {
  label: string;
  icon?: IconName;
  pressed?: boolean;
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
        props.pressed == null ? "ToolIcon_type_button" : "ToolIcon_type_toggle",
        `ToolIcon_size_${props.size || "medium"}`,
        props.class,
        props.pressed != null
          ? props.pressed && "ToolIcon--checked"
          : props.visible !== false && !props.hidden
            ? "ToolIcon_type_button--show"
            : "ToolIcon_type_button--hide",
        { ToolIcon: !props.hidden },
      )}
      style={props.style}
      hidden={props.hidden}
      title={props.title}
      aria-label={props.label}
      aria-pressed={props.pressed}
      aria-disabled={props.pressed != null ? !!props.disabled : undefined}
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
            viewBox={`0 0 ${iconSize(props.icon)} ${iconSize(props.icon)}`}
            fill={props.icon === "done" ? "currentColor" : "none"}
            stroke={props.icon === "done" ? "none" : "currentColor"}
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width={props.icon === "lineEditor" ? 1.5 : 1.25}
          >
            {pathsForIcon(props.icon).map((d) => (
              <path d={d} />
            ))}
          </svg>
        </div>
      )}
      {props.children}
    </button>
  );
}
