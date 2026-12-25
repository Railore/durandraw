import { useExcalidrawActionManager, useStylesPanelMode } from "./App.context";
import { getPanelAction } from "./actionPanelProps";
import { mountSolidView } from "./mountSolidView";
import { ActionPanelView } from "./ActionPanel.solid";

import type { ActionName, PanelComponentProps } from "../actions/types";

const SolidActionPanel = mountSolidView(ActionPanelView);

export function useActionPanelContext() {
  const manager = useExcalidrawActionManager();
  const mobile = useStylesPanelMode() === "mobile";
  return {
    elements: manager.getElementsIncludingDeleted(),
    appState: manager.getAppState(),
    appProps: manager.app.props,
    app: manager.app,
    mobile,
  };
}

export const ActionPanel = ({
  name,
  data,
}: {
  name: ActionName;
  data?: PanelComponentProps["data"];
}) => {
  const context = useActionPanelContext();
  const manager = context.app.actionManager;
  const action = getPanelAction(manager, name);
  if (!action) {
    return null;
  }

  if (action.PanelView) {
    return <SolidActionPanel name={name} context={{ ...context, data }} />;
  }
  const Panel = action.PanelComponent;
  return Panel ? (
    <Panel
      {...context}
      data={data}
      updateData={(value) => manager.updatePanel(action, value)}
    />
  ) : null;
};
