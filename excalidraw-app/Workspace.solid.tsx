/** @jsxImportSource solid-js */

import {
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  Show,
} from "solid-js";
import { render } from "solid-js/web";

import { isRunningInIframe } from "@excalidraw/common";
import {
  getLanguage,
  subscribeToLanguage,
  t,
} from "@excalidraw/excalidraw/i18n";

import { DrawingTabStrip } from "./DrawingTabStrip.solid";
import { createAppTheme } from "./appTheme";
import { collaborationState } from "./collab/collaborationState";
import { createDrawingWorkspace } from "./data/DrawingWorkspace";

import "./DrawingTabs.scss";

import type { DrawingDocument } from "./data/DrawingDocument";

export type DrawingEditorProps = {
  drawing: DrawingDocument;
  theme: ReturnType<ReturnType<typeof createAppTheme>>;
  onNameChange: (name: string) => void;
};

export function mountWorkspace(
  host: HTMLElement,
  mountEditor: (pane: HTMLElement, props: () => DrawingEditorProps) => void,
) {
  return render(() => {
    const owner = host.ownerDocument.defaultView!;
    const theme = createAppTheme(owner);
    const workspace = createDrawingWorkspace(owner);
    const active = createMemo(workspace.active);
    const isCollaborating = createMemo(
      () => collaborationState().isCollaborating,
    );
    createEffect(() => workspace.setCollaborating(isCollaborating()));

    let pane = host;
    onMount(() => {
      mountEditor(pane, () => {
        const drawing = active();
        return {
          drawing,
          theme: theme(),
          onNameChange: (name) => workspace.rename(drawing, name),
        };
      });
    });

    if (isRunningInIframe()) {
      return null;
    }

    const [language, setLanguage] = createSignal(getLanguage().code);
    onCleanup(subscribeToLanguage(() => setLanguage(getLanguage().code)));
    return (
      <div
        class={`drawing-workspace drawing-workspace--${theme().editorTheme}`}
      >
        <Show when={language()} keyed>
          {(code) => (
            <nav lang={code} aria-label={t("drawingTabs.drawings")}>
              <DrawingTabStrip {...workspace.controls} />
            </nav>
          )}
        </Show>
        <div
          class="drawing-pane"
          ref={(node) => {
            pane = node;
          }}
        />
      </div>
    );
  }, host);
}
