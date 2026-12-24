import { useLayoutEffect, useRef, useState } from "react";

import { t } from "@excalidraw/excalidraw/i18n";
import { isRunningInIframe } from "@excalidraw/common";

import { useAtomValue } from "./app-jotai";
import { isCollaboratingAtom } from "./collab/Collab";
import { DrawingDocument } from "./data/DrawingDocument";
import { useHandleAppTheme } from "./useHandleAppTheme";

import "./DrawingTabs.scss";

const workspaceKey = "excalidraw-open-drawings";

function restoreWorkspace() {
  try {
    const stored = JSON.parse(localStorage.getItem(workspaceKey) || "[]");
    // Older versions stored only the additional tabs, with an implicit
    // first drawing using the original unsuffixed storage keys.
    const ids: unknown[] = Array.isArray(stored) ? ["", ...stored] : stored.ids;
    const documents = [...new Set(ids)]
      .filter(
        (id): id is string =>
          typeof id === "string" && (!id || /^[a-f0-9-]{36}$/.test(id)),
      )
      .map((id) => new DrawingDocument(id));
    if (documents.length) {
      const active =
        documents.find((doc) => doc.id === stored.active) ?? documents[0];
      return { documents, active };
    }
  } catch {
    // Use the original local drawing when storage is inaccessible.
  }
  const active = new DrawingDocument("");
  return { documents: [active], active };
}

export type DrawingEditorProps = {
  drawing: DrawingDocument;
  theme: ReturnType<typeof useHandleAppTheme>;
  onNameChange: (name: string) => void;
};

export function DrawingTabs({
  children,
}: {
  children: (props: DrawingEditorProps) => React.ReactNode;
}) {
  const [{ documents, active }, setWorkspace] = useState(restoreWorkspace);
  const theme = useHandleAppTheme();
  const collaborating = useAtomValue(isCollaboratingAtom);
  const [storageError, setStorageError] = useState(false);
  const selected = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    selected.current?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [active]);

  const change = (
    next: DrawingDocument,
    list: DrawingDocument[],
    closing?: DrawingDocument,
  ) => {
    if (collaborating) {
      return;
    }
    const owner = selected.current!.ownerDocument.defaultView!;
    if (closing && !owner.confirm(t("drawingTabs.discard"))) {
      return;
    }
    try {
      const ids = list.map((doc) => doc.id);
      owner.localStorage.setItem(
        workspaceKey,
        JSON.stringify({ ids, active: next.id }),
      );
      setStorageError(false);
    } catch {
      setStorageError(true);
      return;
    }
    if (active !== next && active !== closing) {
      active.suspend();
    }
    closing?.discard(owner);
    if (next !== active) {
      next.activate();
    }
    setWorkspace({ documents: list, active: next });
  };

  const editor = children({
    drawing: active,
    theme,
    onNameChange: (name) => {
      if (active.name !== name) {
        active.name = name;
        setWorkspace((prev) => ({ ...prev }));
      }
    },
  });
  if (isRunningInIframe()) {
    return <>{editor}</>;
  }
  return (
    <div
      className={`drawing-workspace drawing-workspace--${theme.editorTheme}`}
    >
      <nav aria-label={t("drawingTabs.drawings")}>
        <div className="drawing-list">
          {documents.map((doc, index) => {
            const untitled = t("labels.untitled");
            const title =
              !doc.name ||
              (doc.name.startsWith(`${untitled}-`) &&
                /-\d{4}-\d\d-\d\d-\d{4}$/.test(doc.name))
                ? `${untitled} ${index + 1}`
                : doc.name;
            return (
              <div
                key={doc.id}
                className="drawing-tab"
                data-active={active === doc}
              >
                <button
                  type="button"
                  ref={doc === active ? selected : null}
                  aria-current={active === doc}
                  title={title}
                  disabled={collaborating}
                  onClick={() => doc !== active && change(doc, documents)}
                >
                  {title}
                </button>
                {documents.length > 1 && (
                  <button
                    type="button"
                    aria-label={`${t("buttons.close")} ${title}`}
                    disabled={collaborating}
                    onClick={() =>
                      change(
                        active === doc
                          ? (documents[index - 1] ?? documents[1])
                          : active,
                        documents.filter((item) => item !== doc),
                        doc,
                      )
                    }
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <button
          type="button"
          aria-label={t("drawingTabs.add")}
          title={t("drawingTabs.add")}
          disabled={collaborating}
          onClick={(event) => {
            const doc = new DrawingDocument(
              event.currentTarget.ownerDocument.defaultView!.crypto.randomUUID(),
            );
            change(doc, [...documents, doc]);
          }}
        >
          +
        </button>
        {storageError && (
          <span role="alert">{t("alerts.localStorageQuotaExceeded")}</span>
        )}
      </nav>
      <div className="drawing-pane">{editor}</div>
    </div>
  );
}
