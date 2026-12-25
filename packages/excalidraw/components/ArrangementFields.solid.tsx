/** @jsxImportSource solid-js */

import { For, Show } from "solid-js";

import { ActionPanelView } from "./ActionPanel.solid";
import { createTranslation } from "./createTranslation";

import type { SolidActionPanelContext } from "./actionPanelProps";
import type { ActionName } from "../actions/types";

const layerActions = [
  "sendToBack",
  "sendBackward",
  "bringForward",
  "bringToFront",
] as const satisfies readonly ActionName[];

const horizontalActions = [
  "alignLeft",
  "alignHorizontallyCentered",
  "alignRight",
] as const satisfies readonly ActionName[];

const verticalActions = [
  "alignTop",
  "alignVerticallyCentered",
  "alignBottom",
] as const satisfies readonly ActionName[];

export function LayersField(props: { context: SolidActionPanelContext }) {
  const translate = createTranslation();
  return (
    <fieldset>
      <legend>{translate()("labels.layers")}</legend>
      <div class="buttonList">
        <For each={layerActions}>
          {(name) => <ActionPanelView name={name} context={props.context} />}
        </For>
      </div>
    </fieldset>
  );
}

export function AlignField(props: {
  context: SolidActionPanelContext;
  showDistribute: boolean;
}) {
  const translate = createTranslation();
  const horizontal = () => {
    // Re-read the mounted editor's direction when the language changes.
    translate();
    return props.context.app.ownerDocument.documentElement.dir === "rtl"
      ? [...horizontalActions].reverse()
      : horizontalActions;
  };
  return (
    <fieldset>
      <legend>{translate()("labels.align")}</legend>
      <div class="buttonList align-buttons">
        <div class="align-buttons__row">
          <For each={horizontal()}>
            {(name) => <ActionPanelView name={name} context={props.context} />}
          </For>
          <Show when={props.showDistribute}>
            <ActionPanelView
              name="distributeHorizontally"
              context={props.context}
            />
          </Show>
        </div>
        <div class="align-buttons__row">
          <For each={verticalActions}>
            {(name) => <ActionPanelView name={name} context={props.context} />}
          </For>
          <Show when={props.showDistribute}>
            <ActionPanelView
              name="distributeVertically"
              context={props.context}
            />
          </Show>
        </div>
      </div>
    </fieldset>
  );
}
