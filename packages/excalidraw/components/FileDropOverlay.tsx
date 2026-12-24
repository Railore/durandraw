import { useEffect, useRef } from "react";

import { useExcalidrawContainer } from "./App.context";
import { mountFileDropOverlay } from "./FileDropOverlay.solid";

export const FileDropOverlay = () => {
  const { container } = useExcalidrawContainer();
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (host && container) {
      return mountFileDropOverlay(host, container);
    }
  }, [container]);

  return <div ref={hostRef} style={{ display: "contents" }} />;
};
