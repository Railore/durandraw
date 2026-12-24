/** @jsxImportSource solid-js */

import { Show, createSignal, onCleanup } from "solid-js";
import { render } from "solid-js/web";

import { KEYS, MIME_TYPES } from "@excalidraw/common";

import { subscribeToLanguage, t } from "../i18n";

import "./FileDropOverlay.scss";

type FileDropState = {
  shiftKey: boolean;
  // "unknown": no MIME type, which is what OS-dragged .excalidraw and
  // .excalidrawlib files both report, so it can be either until dropped
  kind: "scene" | "library" | "unknown";
};

export function mountFileDropOverlay(
  host: HTMLElement,
  container: HTMLElement,
): () => void {
  const { ownerDocument } = host;
  const ownerWindow = ownerDocument.defaultView;

  return render(() => {
    const [dragState, setDragState] = createSignal<FileDropState | null>(null);
    // The translator reads the active locale but retains its function identity.
    const [translate, setTranslate] = createSignal(t, { equals: false });
    onCleanup(subscribeToLanguage(() => setTranslate(() => t)));

    let dragDepth = 0;
    const reset = () => {
      dragDepth = 0;
      setDragState(null);
    };
    const isFileDrag = (event: DragEvent) =>
      Array.from(event.dataTransfer?.types ?? []).includes("Files");

    const update = (event: DragEvent) => {
      const files = Array.from(event.dataTransfer?.items ?? []).filter(
        (item) => item.kind === "file",
      );
      // Filenames are protected until drop, so .excalidraw.png/.svg exports
      // cannot be distinguished here. Keep the canvas visible for all images.
      if (files.some((file) => file.type.startsWith("image/"))) {
        setDragState(null);
        return;
      }

      const type = files[0]?.type;
      const kind: FileDropState["kind"] =
        type === MIME_TYPES.excalidrawlib
          ? "library"
          : type
            ? "scene"
            : "unknown";

      setDragState((previous) =>
        previous?.shiftKey === event.shiftKey && previous.kind === kind
          ? previous
          : { shiftKey: event.shiftKey, kind },
      );
    };
    const onDragEnter = (event: DragEvent) => {
      if (isFileDrag(event)) {
        dragDepth++;
        update(event);
      }
    };
    const onDragOver = (event: DragEvent) => {
      // App's own dragover listener already calls preventDefault()
      if (isFileDrag(event)) {
        // Shift defaults the drag to "move" (and its cursor), but we only
        // ever copy the file in
        if (event.dataTransfer) {
          event.dataTransfer.dropEffect = "copy";
        }
        dragDepth = Math.max(1, dragDepth);
        update(event);
      }
    };
    const onDragLeave = () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) {
        reset();
      }
    };
    const onKeyChange = (event: KeyboardEvent) => {
      if (event.key === KEYS.ESCAPE) {
        reset();
      } else if (event.key === "Shift") {
        setDragState((previous) =>
          previous ? { ...previous, shiftKey: event.shiftKey } : previous,
        );
      }
    };

    container.addEventListener("dragenter", onDragEnter);
    container.addEventListener("dragover", onDragOver);
    container.addEventListener("dragleave", onDragLeave);
    ownerDocument.addEventListener("drop", reset, true);
    ownerDocument.addEventListener("dragend", reset, true);
    ownerDocument.addEventListener("keydown", onKeyChange, true);
    ownerDocument.addEventListener("keyup", onKeyChange, true);
    ownerWindow?.addEventListener("blur", reset);

    onCleanup(() => {
      container.removeEventListener("dragenter", onDragEnter);
      container.removeEventListener("dragover", onDragOver);
      container.removeEventListener("dragleave", onDragLeave);
      ownerDocument.removeEventListener("drop", reset, true);
      ownerDocument.removeEventListener("dragend", reset, true);
      ownerDocument.removeEventListener("keydown", onKeyChange, true);
      ownerDocument.removeEventListener("keyup", onKeyChange, true);
      ownerWindow?.removeEventListener("blur", reset);
    });

    return (
      <Show when={dragState()}>
        {(state) => {
          const keepsContent = () =>
            state().shiftKey || state().kind === "library";

          return (
            <div
              class="file-drop-overlay"
              classList={{ "file-drop-overlay--keep": keepsContent() }}
            >
              <div class="file-drop-overlay__card">
                <div role="status" aria-live="polite" aria-atomic="true">
                  <div class="file-drop-overlay__title">
                    {translate()(
                      state().kind === "library"
                        ? "fileDrop.importLibrary"
                        : state().shiftKey
                          ? "fileDrop.add"
                          : "fileDrop.replace",
                    )}
                  </div>
                  <div class="file-drop-overlay__hint">
                    {keepsContent()
                      ? translate()("fileDrop.keepHint")
                      : translate()("fileDrop.replaceHint")
                          .split(/<shift>(.*?)<\/shift>/s)
                          .map((text, index) =>
                            index % 2 ? <kbd>{text}</kbd> : text,
                          )}
                  </div>
                  <Show when={state().kind === "unknown"}>
                    <div class="file-drop-overlay__hint file-drop-overlay__hint--secondary">
                      ({translate()("fileDrop.libraryHint")})
                    </div>
                  </Show>
                </div>
                <div class="file-drop-overlay__illustration" aria-hidden="true">
                  {(["back", "front"] as const).map((position) => (
                    <svg
                      class={`file-drop-overlay__file file-drop-overlay__file--${position}`}
                      viewBox="0 0 100 128"
                      fill="none"
                    >
                      <path
                        class="file-drop-overlay__paper"
                        d="M16 3h43l28 28v81c0 7-4 12-12 12H16c-8 0-12-5-12-12V15C4 7 8 3 16 3Z"
                      />
                      <path d="M59 3v20c0 6 3 8 9 8h19" />
                      <path
                        class="file-drop-overlay__lines"
                        d="M24 61h43M24 77h43M24 93h26"
                      />
                      {position === "back" && (
                        <path
                          class="file-drop-overlay__cross"
                          d="M18 44l24 24M42 44L18 68"
                        />
                      )}
                    </svg>
                  ))}
                </div>
              </div>
            </div>
          );
        }}
      </Show>
    );
  }, host);
}
