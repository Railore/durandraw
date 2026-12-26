/** @jsxImportSource solid-js */

import clsx from "clsx";
import { createMemo, createRenderEffect, onCleanup } from "solid-js";
import { insert } from "solid-js/web";

import { KEYS, THEME } from "@excalidraw/common";

import { DialogShell } from "./Dialog.solid";
import { setIsLibraryMenuOpen } from "./libraryMenuState";

import type { AppClassProperties } from "../types";
import type { JSX } from "solid-js";

export type DialogRootProps = {
  app: AppClassProperties;
  fullscreen: boolean;
  className?: string;
  titleId?: string;
  ariaLabel?: string;
  titleSlot: JSX.Element;
  contentSlot: JSX.Element;
  autofocus?: boolean | "dialog";
  maxWidth: number;
  showCloseButton?: boolean;
  closeOnClickOutside?: boolean;
  onCloseRequest: () => void;
};

function preventFileNavigation(event: DragEvent) {
  if (event.dataTransfer?.types.includes("Files")) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "none";
  }
}

export function closeDialog(
  app: AppClassProperties,
  opener: Element | null,
  onCloseRequest: () => void,
) {
  app.setAppState({ openMenu: null });
  setIsLibraryMenuOpen(false);
  (opener as HTMLElement | null)?.focus?.();
  onCloseRequest();
}

export function DialogRoot(props: DialogRootProps) {
  const { app } = props;
  const { ownerDocument } = app;
  const opener = ownerDocument.activeElement;
  const root = ownerDocument.createElement("div");
  const close = () => closeDialog(app, opener, props.onCloseRequest);
  const dark = createMemo(() => app.readCommittedState().theme === THEME.DARK);
  createRenderEffect(() => {
    root.className = clsx("excalidraw excalidraw-modal-container", {
      "excalidraw--mobile": props.fullscreen,
      "theme--dark": dark(),
    });
  });
  root.addEventListener("dragover", preventFileNavigation);
  root.addEventListener("drop", preventFileNavigation);
  root.addEventListener("keydown", (event) => {
    if (event.key === KEYS.ESCAPE) {
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    }
  });
  ownerDocument.body.append(root);
  onCleanup(() => root.remove());
  insert(
    root,
    <DialogShell
      titleId={props.titleId}
      titleSlot={props.titleSlot}
      contentSlot={props.contentSlot}
      ariaLabel={props.ariaLabel}
      className={clsx("Dialog", props.className, {
        "Dialog--fullscreen": props.fullscreen,
      })}
      autofocus={props.autofocus}
      maxWidth={props.maxWidth}
      showCloseButton={props.fullscreen || !!props.showCloseButton}
      closeOnClickOutside={props.closeOnClickOutside}
      onClose={close}
      animationsDisabled={ownerDocument.body.classList.contains(
        "excalidraw-animations-disabled",
      )}
    />,
  );
  return null;
}
