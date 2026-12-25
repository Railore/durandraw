/** @jsxImportSource solid-js */

import { For, Show, createEffect, createSignal } from "solid-js";
import { t } from "@excalidraw/excalidraw/i18n";

import type { DrawingDocument } from "./data/DrawingDocument";

export type DrawingTabStripProps = {
  documents: DrawingDocument[];
  active: DrawingDocument;
  activeName: string;
  collaborating: boolean;
  storageError: boolean;
  select: (doc: DrawingDocument) => void;
  close: (doc: DrawingDocument) => void;
  canRename: (doc: DrawingDocument) => boolean;
  rename: (doc: DrawingDocument, name: string) => void;
  add: () => void;
};

export function DrawingTabStrip(props: DrawingTabStripProps) {
  return (
    <>
      <div class="drawing-list">
        <For each={props.documents}>
          {(doc, index) => {
            let button!: HTMLButtonElement;
            let input: HTMLInputElement | undefined;
            const [editing, setEditing] = createSignal(false);
            createEffect(() => {
              if (props.active === doc) {
                button.scrollIntoView?.({
                  block: "nearest",
                  inline: "nearest",
                });
              }
            });
            createEffect(() => {
              if (editing()) {
                input?.focus();
                input?.select();
              }
            });
            createEffect(() => {
              if (props.active !== doc || props.collaborating) {
                setEditing(false);
              }
            });
            const title = () => {
              const untitled = t("labels.untitled");
              const name = doc === props.active ? props.activeName : doc.name;
              return !name ||
                (name.startsWith(`${untitled}-`) &&
                  /-\d{4}-\d\d-\d\d-\d{4}$/.test(name))
                ? `${untitled} ${index() + 1}`
                : name;
            };
            const startRename = () => {
              if (props.canRename(doc)) {
                setEditing(true);
              }
            };
            const finishRename = (value: string, restoreFocus = false) => {
              if (!editing()) {
                return;
              }
              setEditing(false);
              const name = value.trim();
              if (name && name !== title()) {
                props.rename(doc, name);
              }
              if (restoreFocus) {
                button.focus();
              }
            };
            return (
              <div class="drawing-tab" data-active={props.active === doc}>
                <button
                  type="button"
                  ref={button}
                  aria-current={props.active === doc}
                  title={title()}
                  disabled={props.collaborating}
                  hidden={editing()}
                  onClick={() => doc !== props.active && props.select(doc)}
                  onDblClick={startRename}
                  on:keydown={(event) => {
                    if (event.key === "F2") {
                      event.preventDefault();
                      event.stopPropagation();
                      startRename();
                    }
                  }}
                >
                  {title()}
                </button>
                <Show when={editing()}>
                  <input
                    ref={(node) => {
                      input = node;
                      node.value = title();
                    }}
                    type="text"
                    class="drawing-tab-name-input"
                    aria-label={t("drawingTabs.rename")}
                    onBlur={(event) => finishRename(event.currentTarget.value)}
                    on:keydown={(event) => {
                      event.stopPropagation();
                      if (event.isComposing || event.keyCode === 229) {
                        return;
                      }
                      if (event.key === "Enter" || event.key === "Escape") {
                        event.preventDefault();
                        finishRename(
                          event.key === "Enter"
                            ? event.currentTarget.value
                            : "",
                          true,
                        );
                      }
                    }}
                  />
                </Show>
                <Show when={props.documents.length > 1}>
                  <button
                    type="button"
                    aria-label={`${t("buttons.close")} ${title()}`}
                    disabled={props.collaborating}
                    onClick={() => props.close(doc)}
                  >
                    ×
                  </button>
                </Show>
              </div>
            );
          }}
        </For>
      </div>
      <button
        type="button"
        aria-label={t("drawingTabs.add")}
        title={t("drawingTabs.add")}
        disabled={props.collaborating}
        onClick={props.add}
      >
        +
      </button>
      <Show when={props.storageError}>
        <span role="alert">{t("alerts.localStorageQuotaExceeded")}</span>
      </Show>
    </>
  );
}
