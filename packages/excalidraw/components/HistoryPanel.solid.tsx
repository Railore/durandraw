/** @jsxImportSource solid-js */

import { createSignal, onCleanup } from "solid-js";

import { MOBILE_ACTION_BUTTON_BG } from "@excalidraw/common";

import type { History } from "@excalidraw/history";

import { subscribeToLanguage, t } from "../i18n";

import { ActionPanelView } from "./ActionPanel.solid";
import { createTranslation } from "./createTranslation";
import { SolidToolButton } from "./SolidToolButton.solid";
import { SolidTooltip } from "./Tooltip.solid";

import type { SolidActionPanelContext } from "./actionPanelProps";
import type { SolidActionPanelProps } from "../actions/types";

export function historyPanel(history: History, name: "undo" | "redo") {
  const key = name === "undo" ? "isUndoStackEmpty" : "isRedoStackEmpty";
  const label = () => t(name === "undo" ? "buttons.undo" : "buttons.redo");

  return (props: SolidActionPanelProps) => {
    const [disabled, setDisabled] = createSignal(history[key]);
    const [title, setTitle] = createSignal(label());
    onCleanup(subscribeToLanguage(() => setTitle(label())));
    onCleanup(
      history.onHistoryChangedEmitter.on((event) => setDisabled(event[key])),
    );

    return (
      <SolidToolButton
        size={props.data?.size}
        style={props.mobile ? MOBILE_ACTION_BUTTON_BG : undefined}
        label={title()}
        testId={`button-${name}`}
        disabled={disabled()}
        onClick={(event) => props.updateData(event)}
        icon={name}
      />
    );
  };
}

export function UndoRedoButtons(props: {
  class?: string;
  context: SolidActionPanelContext;
}) {
  const translate = createTranslation();
  return (
    <div class={`undo-redo-buttons ${props.class ?? ""}`}>
      <div class="undo-button-container">
        <SolidTooltip label={translate()("buttons.undo")} delay>
          <ActionPanelView name="undo" context={props.context} />
        </SolidTooltip>
      </div>
      <div class="redo-button-container">
        <SolidTooltip label={translate()("buttons.redo")} delay>
          <ActionPanelView name="redo" context={props.context} />
        </SolidTooltip>
      </div>
    </div>
  );
}
