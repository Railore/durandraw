/** @jsxImportSource solid-js */

import { createMemo, Show } from "solid-js";

import { MOBILE_ACTION_BUTTON_BG } from "@excalidraw/common";
import {
  getNonDeletedElements,
  isEmbeddableElement,
  isLineElement,
} from "@excalidraw/element";

import { getSelectedElements, isSomeElementSelected } from "../scene";
import { getShortcutKey } from "../shortcut";

import { createTranslation } from "./createTranslation";
import { getContextMenuLabel } from "./hyperlink/Hyperlink";
import { SolidToolButton } from "./SolidToolButton.solid";
import { hideTooltip } from "./Tooltip";
import { SolidTooltip } from "./Tooltip.solid";

import type {
  PanelComponentProps,
  SolidActionPanelProps,
} from "../actions/types";

export function selectionPanel(icon: "duplicate" | "delete") {
  return (props: SolidActionPanelProps) => {
    const translate = createTranslation();
    const label = () =>
      translate()(
        icon === "duplicate" ? "labels.duplicateSelection" : "labels.delete",
      );
    return (
      <SolidToolButton
        icon={icon}
        label={label()}
        title={
          icon === "duplicate"
            ? `${label()} — ${getShortcutKey("CtrlOrCmd+D")}`
            : label()
        }
        disabled={
          !isSomeElementSelected(
            getNonDeletedElements(props.elements),
            props.appState,
          )
        }
        style={
          props.mobile && props.appState.openPopup !== "compactOtherProperties"
            ? MOBILE_ACTION_BUTTON_BG
            : undefined
        }
        onClick={() => props.updateData(null)}
      />
    );
  };
}

export const cropPanel = (props: SolidActionPanelProps) => {
  const translate = createTranslation();
  const label = () => translate()("helpDialog.cropStart");
  return (
    <SolidToolButton
      icon="crop"
      label={label()}
      title={label()}
      onClick={() => props.updateData(null)}
    />
  );
};

export const finalizePanel = (props: SolidActionPanelProps) => {
  const translate = createTranslation();
  const label = () => translate()("buttons.done");
  return (
    <SolidToolButton
      icon="done"
      title={label()}
      label={label()}
      visible={props.appState.multiElement != null}
      size={props.data?.size}
      style={{ "pointer-events": "all" }}
      onClick={(event) => props.updateData(event)}
    />
  );
};

export const linkPanel = (props: SolidActionPanelProps) => {
  const translate = createTranslation();
  const selected = createMemo(() =>
    getSelectedElements(props.elements, props.appState),
  );
  return (
    <SolidToolButton
      icon="link"
      label={translate()(
        getContextMenuLabel(
          getNonDeletedElements(props.elements),
          props.appState,
        ),
      )}
      title={`${translate()(isEmbeddableElement(props.elements[0]) ? "labels.link.labelEmbed" : "labels.link.label")} - ${getShortcutKey("CtrlOrCmd+K")}`}
      pressed={selected().length === 1 && !!selected()[0].link}
      onClick={() => props.updateData(null)}
    />
  );
};

export const lineEditorPanel = (props: SolidActionPanelProps) => {
  const translate = createTranslation();
  const selected = () =>
    props.app.scene.getSelectedElements({
      selectedElementIds: props.appState.selectedElementIds,
    })[0];
  const label = () =>
    translate()(
      selected()?.type === "arrow"
        ? "labels.lineEditor.editArrow"
        : "labels.lineEditor.edit",
    );
  return (
    <Show when={selected()}>
      <SolidToolButton
        icon="lineEditor"
        label={label()}
        title={label()}
        onClick={() => props.updateData(null)}
      />
    </Show>
  );
};

export function PolygonButton(props: PanelComponentProps) {
  const translate = createTranslation();
  // Only expose the toggle for breaking existing polygons.
  const canBreak = () => {
    const selected = props.app.scene.getSelectedElements({
      selectedElementIds: props.appState.selectedElementIds,
    });
    return (
      selected.length > 0 &&
      selected.every(
        (el) => isLineElement(el) && el.polygon && el.points.length >= 3,
      )
    );
  };
  const label = () => translate()("labels.polygon.breakPolygon");
  return (
    <Show when={canBreak()}>
      <SolidToolButton
        icon="polygon"
        pressed
        label={label()}
        title={label()}
        style={{ "margin-left": "auto" }}
        onClick={() => {
          const manager = props.app.actionManager;
          manager.updatePanel(manager.actions.togglePolygon, null);
        }}
      />
    </Show>
  );
}

export const minimapPanel = (props: SolidActionPanelProps) => {
  const translate = createTranslation();
  const label = () => translate()("labels.minimap");
  return (
    <SolidTooltip label={label()} delay>
      <SolidToolButton
        icon="minimap"
        class="minimap-toggle-button"
        pressed={props.appState.minimapEnabled}
        label={label()}
        testId="button-minimap"
        onClick={() => {
          if (!props.appState.minimapEnabled) {
            hideTooltip();
          }
          props.updateData(null);
        }}
      />
    </SolidTooltip>
  );
};
