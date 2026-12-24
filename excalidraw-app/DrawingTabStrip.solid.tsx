/** @jsxImportSource solid-js */

import { For, Show, createEffect } from "solid-js";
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
  add: () => void;
};

export function DrawingTabStrip(props: DrawingTabStripProps) {
  return (
    <>
      <div class="drawing-list">
        <For each={props.documents}>
          {(doc, index) => {
            let button!: HTMLButtonElement;
            createEffect(() => {
              if (props.active === doc) {
                button.scrollIntoView?.({
                  block: "nearest",
                  inline: "nearest",
                });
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
            return (
              <div class="drawing-tab" data-active={props.active === doc}>
                <button
                  type="button"
                  ref={button}
                  aria-current={props.active === doc}
                  title={title()}
                  disabled={props.collaborating}
                  onClick={() => doc !== props.active && props.select(doc)}
                >
                  {title()}
                </button>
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
