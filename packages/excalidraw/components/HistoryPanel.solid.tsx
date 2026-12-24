/** @jsxImportSource solid-js */

import { createSignal, onCleanup } from "solid-js";

import { MOBILE_ACTION_BUTTON_BG } from "@excalidraw/common";

import type { History } from "@excalidraw/history";

import { subscribeToLanguage, t } from "../i18n";

import { SolidToolButton } from "./SolidToolButton.solid";
import { solidActionPanel } from "./SolidActionPanel";

export function historyPanel(history: History, name: "undo" | "redo") {
  const key = name === "undo" ? "isUndoStackEmpty" : "isRedoStackEmpty";
  const label = () => t(name === "undo" ? "buttons.undo" : "buttons.redo");

  return solidActionPanel((props) => {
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
  });
}
