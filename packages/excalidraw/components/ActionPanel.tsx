import { useExcalidrawActionManager } from "./App.context";

import type { ActionName, PanelComponentProps } from "../actions/types";

export const ActionPanel = ({
  name,
  data,
}: {
  name: ActionName;
  data?: PanelComponentProps["data"];
}) => {
  const manager = useExcalidrawActionManager();
  const action = manager.actions[name];
  const Panel = action?.PanelComponent;
  const { canvasActions } = manager.app.props.UIOptions;
  if (
    !Panel ||
    (name in canvasActions &&
      !canvasActions[name as keyof typeof canvasActions])
  ) {
    return null;
  }

  return (
    <Panel
      elements={manager.getElementsIncludingDeleted()}
      appState={manager.getAppState()}
      updateData={(value) => manager.updatePanel(action, value)}
      appProps={manager.app.props}
      app={manager.app}
      data={data}
    />
  );
};
