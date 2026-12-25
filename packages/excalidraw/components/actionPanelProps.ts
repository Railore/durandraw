import type { ActionManager } from "../actions/manager";
import type { ActionName, SolidActionPanelProps } from "../actions/types";

export type SolidActionPanelContext = Omit<SolidActionPanelProps, "updateData">;

export function getPanelAction(manager: ActionManager, name: ActionName) {
  const { canvasActions } = manager.app.props.UIOptions;
  if (
    name in canvasActions &&
    !canvasActions[name as keyof typeof canvasActions]
  ) {
    return;
  }
  return manager.actions[name];
}
