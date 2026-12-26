/** @jsxImportSource solid-js */

import clsx from "clsx";
import { createEffect, createMemo, onCleanup, Show } from "solid-js";

import { KEYS, queryFocusableElements } from "@excalidraw/common";

import { actionIconPaths } from "./actionIconPaths";
import { createTranslation } from "./createTranslation";

import "./Dialog.scss";
import "./Island.scss";
import "./Modal.scss";

import type { JSX } from "solid-js";

export type DialogShellProps = {
  className?: string;
  titleId?: string;
  ariaLabel?: string;
  titleSlot: JSX.Element;
  contentSlot: JSX.Element;
  maxWidth: number;
  autofocus?: boolean | "dialog";
  showCloseButton: boolean;
  closeOnClickOutside?: boolean;
  animationsDisabled: boolean;
  onClose: () => void;
};

export function DialogShell(props: DialogShellProps) {
  let modalContent!: HTMLDivElement;
  let island!: HTMLDivElement;
  const { titleSlot, contentSlot } = props;
  const translate = createTranslation();
  const autofocus = createMemo(() => props.autofocus);

  createEffect(() => {
    const preference = autofocus();
    if (preference === false) {
      return;
    }

    const ownerWindow = island.ownerDocument.defaultView;
    if (ownerWindow) {
      const timer = ownerWindow.setTimeout(() => {
        if (preference === "dialog") {
          modalContent.focus();
        } else {
          const focusables = queryFocusableElements(island);
          (focusables[1] || focusables[0])?.focus();
        }
      });
      onCleanup(() => ownerWindow.clearTimeout(timer));
    }
  });

  const trapTab = (event: KeyboardEvent) => {
    if (event.key !== KEYS.TAB) {
      return;
    }
    const focusables = queryFocusableElements(island);
    if (!focusables.length) {
      event.preventDefault();
      return;
    }
    const { activeElement } = island.ownerDocument;
    if (
      event.shiftKey &&
      (activeElement === focusables[0] || activeElement === modalContent)
    ) {
      focusables[focusables.length - 1].focus();
      event.preventDefault();
    } else if (
      !event.shiftKey &&
      activeElement === focusables[focusables.length - 1]
    ) {
      focusables[0].focus();
      event.preventDefault();
    }
  };

  return (
    <div
      class={clsx("Modal", props.className, {
        "animations-disabled": props.animationsDisabled,
      })}
      role="dialog"
      aria-modal="true"
      aria-labelledby={props.titleId}
      aria-label={props.ariaLabel}
    >
      <div
        class="Modal__background"
        aria-hidden="true"
        on:click={() => {
          if (props.closeOnClickOutside !== false) {
            props.onClose();
          }
        }}
      />
      <div
        ref={modalContent}
        class="Modal__content"
        style={{ "--max-width": `${props.maxWidth}px` }}
        tabIndex={0}
        on:keydown={trapTab}
      >
        <div ref={island} class="Island">
          <Show when={props.titleId}>
            <h2 id={props.titleId} class="Dialog__title">
              {titleSlot}
            </h2>
          </Show>
          <Show when={props.showCloseButton}>
            <button
              type="button"
              class="Dialog__close"
              on:click={() => props.onClose()}
              title={translate()("buttons.close")}
              aria-label={translate()("buttons.close")}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.25"
                stroke-linecap="round"
              >
                <path d={actionIconPaths.close} />
              </svg>
            </button>
          </Show>
          {contentSlot}
        </div>
      </div>
    </div>
  );
}
