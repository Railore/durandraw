import { ErrorDialog } from "@excalidraw/excalidraw/components/ErrorDialog";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";

import { CollabController } from "./CollabController";

import type { CollabProps } from "./CollabController";

export default function Collab(props: CollabProps) {
  // The drawing's keyed API provider gives each editor its own controller.
  const [controller] = useState(() => new CollabController(props));
  const errorMessage = useSyncExternalStore(
    controller.subscribeToError,
    controller.getErrorMessage,
  );

  useLayoutEffect(() => {
    controller.mount();
    return () => controller.unmount();
  }, [controller]);

  return errorMessage === null ? null : (
    <ErrorDialog onClose={() => controller.setErrorDialog(null)}>
      {errorMessage}
    </ErrorDialog>
  );
}
