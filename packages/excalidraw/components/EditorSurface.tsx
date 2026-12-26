import { createPortal } from "react-dom";

import { EditorSurfaceView } from "./EditorSurface.solid";
import { mountSolidView } from "./mountSolidView";

import type { DOMAttributes, ReactNode } from "react";

import type { EditorSurfaceViewProps } from "./EditorSurface.solid";

const SurfaceView = mountSolidView(EditorSurfaceView);

type Props = EditorSurfaceViewProps &
  Pick<
    DOMAttributes<HTMLDivElement>,
    | "onPointerDownCapture"
    | "onDrop"
    | "onKeyDown"
    | "onPointerEnter"
    | "onPointerLeave"
  > & { children: ReactNode };

// The portal preserves React context and the bubbling order of legacy UI
// handlers. Mount the surface first so those children can measure it.
export function EditorSurface({
  container,
  className,
  uiPointerEvents,
  setContainer,
  children,
  ...events
}: Props) {
  return (
    <div style={{ display: "contents" }} {...events}>
      <SurfaceView
        container={container}
        className={className}
        uiPointerEvents={uiPointerEvents}
        setContainer={setContainer}
      />
      {createPortal(children, container)}
    </div>
  );
}
