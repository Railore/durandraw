import { createSignal } from "solid-js";

import { actionClearCanvas } from "../actions";
import { useSolidValue } from "../hooks/useSolidValue";
import { t } from "../i18n";

import { useExcalidrawActionManager } from "./App.context";
import ConfirmDialog from "./ConfirmDialog";

const [readActiveConfirmDialog, setActiveConfirmDialog] = createSignal<
  "clearCanvas" | null
>(null);

export { setActiveConfirmDialog };

export const ActiveConfirmDialog = () => {
  const activeConfirmDialog = useSolidValue(readActiveConfirmDialog);
  const actionManager = useExcalidrawActionManager();

  if (!activeConfirmDialog) {
    return null;
  }

  if (activeConfirmDialog === "clearCanvas") {
    return (
      <ConfirmDialog
        onConfirm={() => {
          actionManager.executeAction(actionClearCanvas);
          setActiveConfirmDialog(null);
        }}
        onCancel={() => setActiveConfirmDialog(null)}
        title={t("clearCanvasDialog.title")}
      >
        <p className="clear-canvas__content"> {t("alerts.clearReset")}</p>
      </ConfirmDialog>
    );
  }

  return null;
};
