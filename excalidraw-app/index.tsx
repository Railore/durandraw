import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createEffect, onCleanup } from "solid-js";

import "../excalidraw-app/sentry";

import ExcalidrawApp from "./App";
import { mountWorkspace } from "./Workspace.solid";
import { registerServiceWorker } from "./registerServiceWorker";

// the entry's JavaScript and CSS loaded and ran (`scripts/stats/perf.mjs`)
performance.mark("excalidraw:app-start");

window.__EXCALIDRAW_SHA__ = import.meta.env.VITE_APP_GIT_SHA;
const rootElement = document.getElementById("root")!;
registerServiceWorker(rootElement);
mountWorkspace(rootElement, (pane, props) => {
  const editor = createRoot(pane);
  onCleanup(() => editor.unmount());
  createEffect(() => {
    editor.render(
      <StrictMode>
        <ExcalidrawApp {...props()} />
      </StrictMode>,
    );
  });
});
