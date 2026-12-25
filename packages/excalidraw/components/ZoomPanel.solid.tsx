/** @jsxImportSource solid-js */

import {
  createRenderEffect,
  createRoot,
  createSignal,
  onCleanup,
} from "solid-js";

import { MAX_ZOOM, MIN_ZOOM } from "@excalidraw/common";

import { subscribeToLanguage, t } from "../i18n";
import { getShortcutKey } from "../shortcut";

import { SolidToolButton } from "./SolidToolButton.solid";
import { SolidTooltip } from "./Tooltip.solid";

import type { SolidActionPanelProps } from "../actions/types";

import type { AppClassProperties } from "../types";

function createZoom(app: AppClassProperties) {
  const [zoom, setZoom] = createSignal(app.state.zoom.value);
  onCleanup(app.onStateChange("zoom", ({ value }) => setZoom(value)));
  return zoom;
}

// Radix retains focus and menu semantics; only this label changes while zooming.
export function mountZoomLevel(
  button: HTMLButtonElement,
  app: AppClassProperties,
) {
  return createRoot((dispose) => {
    const zoom = createZoom(app);
    const [label, setLabel] = createSignal(t("labels.zoom"));
    onCleanup(subscribeToLanguage(() => setLabel(t("labels.zoom"))));
    createRenderEffect(() => {
      const percent = `${(zoom() * 100).toFixed(0)}%`;
      button.textContent = percent;
      button.setAttribute("aria-label", `${label()}: ${percent}`);
    });
    return dispose;
  });
}

const controls = {
  zoomIn: { class: "zoom-in-button", shortcut: "CtrlOrCmd++" },
  zoomOut: { class: "zoom-out-button", shortcut: "CtrlOrCmd+-" },
  resetZoom: { class: "reset-zoom-button", shortcut: null },
};

export function zoomPanel(name: keyof typeof controls) {
  const control = controls[name];
  const shortcut = control.shortcut && getShortcutKey(control.shortcut);
  const label = () => t(`buttons.${name}`);
  return (props: SolidActionPanelProps) => {
    const zoom = createZoom(props.app);
    const [title, setTitle] = createSignal(label());
    onCleanup(subscribeToLanguage(() => setTitle(label())));

    return (
      <SolidTooltip
        label={shortcut ? `${title()} — ${shortcut}` : title()}
        class={`${control.class}-wrapper`}
        style={name === "resetZoom" ? { height: "100%" } : undefined}
        delay
      >
        <SolidToolButton
          class={`${control.class} zoom-button`}
          icon={name === "resetZoom" ? undefined : name}
          label={title()}
          shortcut={shortcut ?? undefined}
          disabled={
            (name === "zoomIn" && zoom() >= MAX_ZOOM) ||
            (name === "zoomOut" && zoom() <= MIN_ZOOM)
          }
          onClick={() => props.updateData(null)}
        >
          {name === "resetZoom" && `${(zoom() * 100).toFixed(0)}%`}
        </SolidToolButton>
      </SolidTooltip>
    );
  };
}
