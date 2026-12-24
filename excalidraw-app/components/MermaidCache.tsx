import { useOnExcalidrawStateChange } from "@excalidraw/excalidraw";
import { useApp } from "@excalidraw/excalidraw/components/App.context";

import { cacheMermaidChunks } from "../data/cacheMermaidChunks";

export const MermaidCache = () => {
  const app = useApp();
  useOnExcalidrawStateChange(
    (appState) => appState.openDialog?.name === "ttd",
    (isTTDDialogOpen) => {
      if (isTTDDialogOpen) {
        cacheMermaidChunks(app.ownerWindow);
      }
    },
  );

  return null;
};
