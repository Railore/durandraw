import clsx from "clsx";
import { useMemo, useState } from "react";
import { createUniqueId } from "solid-js";
import { createPortal } from "react-dom";

import { KEYS } from "@excalidraw/common";

import { useCreatePortalContainer } from "../hooks/useCreatePortalContainer";

import {
  useApp,
  useEditorInterface,
  useExcalidrawSetAppState,
} from "./App.context";
import { DialogShell } from "./Dialog.solid";
import { setIsLibraryMenuOpen } from "./libraryMenuState";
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

const ShellView = mountSolidView(DialogShell);

export const Dialog = (props: DialogProps) => {
  const app = useApp();
  const [lastActiveElement] = useState(
    () => app.ownerDocument.activeElement as HTMLElement | null,
  );
  const [id] = useState(createUniqueId);
  const isFullscreen = useEditorInterface().formFactor === "phone";
  const setAppState = useExcalidrawSetAppState();
  const modalRoot = useCreatePortalContainer({
    className: "excalidraw-modal-container",
  });
  const slots = useMemo(() => {
    if (!modalRoot) {
      return null;
    }
    const { ownerDocument } = modalRoot;
    const title = ownerDocument.createElement("span");
    const content = ownerDocument.createElement("div");
    title.className = "Dialog__titleContent";
    content.className = "Dialog__content";
    return {
      title,
      content,
      animationsDisabled: ownerDocument.body.classList.contains(
        "excalidraw-animations-disabled",
      ),
    };
  }, [modalRoot]);

  if (!modalRoot || !slots) {
    return null;
  }

  const onClose = () => {
    setAppState({ openMenu: null });
    setIsLibraryMenuOpen(false);
    lastActiveElement?.focus();
    props.onCloseRequest();
  };

  // React dialog contents still handle Escape before the surrounding dialog.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === KEYS.ESCAPE) {
      event.preventDefault();
      event.nativeEvent.stopImmediatePropagation();
      event.stopPropagation();
      onClose();
    }
  };

  return createPortal(
    <div style={{ display: "contents" }} onKeyDown={handleKeyDown}>
      <ShellView
        className={clsx("Dialog", props.className, {
          "Dialog--fullscreen": isFullscreen,
        })}
        titleId={props.title ? id : undefined}
        ariaLabel={props.ariaLabel}
        titleSlot={slots.title}
        contentSlot={slots.content}
        autofocus={props.autofocus}
        maxWidth={getDialogSize(props.size)}
        onClose={onClose}
        showCloseButton={isFullscreen || !!props.showCloseButton}
        closeOnClickOutside={props.closeOnClickOutside}
        animationsDisabled={slots.animationsDisabled}
      />
      {props.title && createPortal(props.title, slots.title)}
      {createPortal(props.children, slots.content)}
    </div>,
    modalRoot,
  );
};
