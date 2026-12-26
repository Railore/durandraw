import { useState } from "react";
import { createPortal } from "react-dom";
import { createUniqueId } from "solid-js";

import { KEYS } from "@excalidraw/common";

import { useApp, useEditorInterface } from "./App.context";
import { closeDialog, DialogRoot } from "./DialogRoot.solid";
import { mountSolidView } from "./mountSolidView";

import type { KeyboardEvent, ReactNode } from "react";

export type DialogSize = number | "small" | "regular" | "wide" | undefined;

export interface DialogProps {
  children: ReactNode;
  className?: string;
  size?: DialogSize;
  onCloseRequest(): void;
  title: ReactNode | false;
  /** Accessible name when the contents provide their own visible heading. */
  ariaLabel?: string;
  /** `true` focuses the first control (after the close button), "dialog" the
   * dialog itself */
  autofocus?: boolean | "dialog";
  closeOnClickOutside?: boolean;
  /** phones always show the button */
  showCloseButton?: boolean;
}

function getDialogSize(size: DialogSize): number {
  if (size && typeof size === "number") {
    return size;
  }
  switch (size) {
    case "small":
      return 550;
    case "wide":
      return 1024;
    case "regular":
    default:
      return 800;
  }
}

const RootView = mountSolidView(DialogRoot);

export const Dialog = (props: DialogProps) => {
  const app = useApp();
  const [id] = useState(createUniqueId);
  const fullscreen = useEditorInterface().formFactor === "phone";
  const [slots] = useState(() => {
    const { ownerDocument } = app;
    const title = ownerDocument.createElement("span");
    const content = ownerDocument.createElement("div");
    title.className = "Dialog__titleContent";
    content.className = "Dialog__content";
    return { title, content, opener: ownerDocument.activeElement };
  });

  // Escape from a React portal would otherwise bubble through the synthetic
  // editor handlers before reaching the native dialog listener.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === KEYS.ESCAPE) {
      event.preventDefault();
      event.nativeEvent.stopImmediatePropagation();
      event.stopPropagation();
      closeDialog(app, slots.opener, props.onCloseRequest);
    }
  };

  return (
    <div style={{ display: "contents" }} onKeyDown={handleKeyDown}>
      <RootView
        app={app}
        fullscreen={fullscreen}
        className={props.className}
        titleId={props.title ? id : undefined}
        ariaLabel={props.ariaLabel}
        titleSlot={slots.title}
        contentSlot={slots.content}
        autofocus={props.autofocus}
        maxWidth={getDialogSize(props.size)}
        onCloseRequest={props.onCloseRequest}
        showCloseButton={props.showCloseButton}
        closeOnClickOutside={props.closeOnClickOutside}
      />
      {props.title && createPortal(props.title, slots.title)}
      {createPortal(props.children, slots.content)}
    </div>
  );
};
