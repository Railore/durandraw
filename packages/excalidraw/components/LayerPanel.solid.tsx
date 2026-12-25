/** @jsxImportSource solid-js */

import { createSignal, onCleanup } from "solid-js";

import { isDarwin } from "@excalidraw/common";

import { subscribeToLanguage, t } from "../i18n";
import { getShortcutKey } from "../shortcut";

import { layerIconPaths } from "./layerIconPaths";

import type { SolidActionPanelProps } from "../actions/types";

type LayerAction =
  "sendBackward" | "bringForward" | "sendToBack" | "bringToFront";

export function layerPanel(name: LayerAction) {
  const outer = name === "sendToBack" || name === "bringToFront";
  const reverse = name === "sendBackward" || name === "sendToBack";
  const modifier = outer ? (isDarwin ? "Alt+" : "Shift+") : "";
  const shortcut = getShortcutKey(
    `CtrlOrCmd+${modifier}${reverse ? "[" : "]"}`,
  );
  const label = () => t(`labels.${name}`);
  const paths = outer ? layerIconPaths.outer : layerIconPaths.step;
  return (props: SolidActionPanelProps) => {
    const [title, setTitle] = createSignal(label());
    onCleanup(subscribeToLanguage(() => setTitle(label())));
    return (
      <button
        type="button"
        class="zIndexButton"
        title={`${title()} — ${shortcut}`}
        aria-label={title()}
        onClick={() => props.updateData(null)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.5"
          style={reverse ? { transform: "rotate(180deg)" } : undefined}
        >
          {paths.map((d) => (
            <path d={d} />
          ))}
        </svg>
      </button>
    );
  };
}
