/** @jsxImportSource solid-js */

import { Show } from "solid-js";

import { getPanelAction } from "./actionPanelProps";

import type { SolidActionPanelContext } from "./actionPanelProps";
import type { ActionName } from "../actions/types";

export function ActionPanelView(props: {
  name: ActionName;
  context: SolidActionPanelContext;
}) {
  const manager = () => props.context.app.actionManager;
  const action = () => getPanelAction(manager(), props.name);
  return (
    <Show keyed when={action()?.PanelView}>
      {(Panel) => (
        <Panel
          {...props.context}
          updateData={(value) => {
            const current = action();
            if (current) {
              manager().updatePanel(current, value);
            }
          }}
        />
      )}
    </Show>
  );
}
