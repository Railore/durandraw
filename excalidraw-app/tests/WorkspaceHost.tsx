import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createEffect } from "solid-js";

import ExcalidrawApp from "../App";
import { mountWorkspace } from "../Workspace.solid";

// Keep the test renderer in charge of React's act() and unmount boundaries.
export default function WorkspaceHost() {
  const host = useRef<HTMLDivElement>(null);
  const [editor, setEditor] = useState<React.ReactPortal | null>(null);
  useLayoutEffect(
    () =>
      mountWorkspace(host.current!, (pane, props) => {
        createEffect(() => {
          setEditor(createPortal(<ExcalidrawApp {...props()} />, pane));
        });
      }),
    [],
  );
  return <div ref={host}>{editor}</div>;
}
