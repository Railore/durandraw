import { batch, createSignal } from "solid-js";

import { t } from "@excalidraw/excalidraw/i18n";

import { DrawingDocument } from "./DrawingDocument";

const workspaceKey = "excalidraw-open-drawings";

function restoreWorkspace(owner: Window) {
  try {
    const stored = JSON.parse(owner.localStorage.getItem(workspaceKey) || "[]");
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

export function createDrawingWorkspace(owner: Window) {
  const [workspace, setWorkspace] = createSignal(restoreWorkspace(owner));
  const [collaborating, setCollaborating] = createSignal(false);
  const [storageError, setStorageError] = createSignal(false);
  const [activeName, setActiveName] = createSignal(workspace().active.name);

  const getRenamableEditor = (doc: DrawingDocument) => {
    const api = doc.api;
    return !collaborating() &&
      workspace().active === doc &&
      api &&
      !api.getAppState().isLoading
      ? api
      : null;
  };

  const change = (
    next: DrawingDocument,
    list: DrawingDocument[],
    closing?: DrawingDocument,
  ) => {
    const { active } = workspace();
    if (collaborating()) {
      return;
    }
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
    batch(() => {
      setWorkspace({ documents: list, active: next });
      setActiveName(next.name);
    });
  };

  return {
    active: () => workspace().active,
    setCollaborating,
    rename(doc: DrawingDocument, name: string) {
      if (doc.name !== name) {
        doc.name = name;
        if (doc === workspace().active) {
          setActiveName(name);
        }
      }
    },
    controls: {
      get documents() {
        return workspace().documents;
      },
      get active() {
        return workspace().active;
      },
      get activeName() {
        return activeName();
      },
      get collaborating() {
        return collaborating();
      },
      get storageError() {
        return storageError();
      },
      canRename(doc: DrawingDocument) {
        return !!getRenamableEditor(doc);
      },
      rename(doc: DrawingDocument, name: string) {
        getRenamableEditor(doc)?.updateScene({ appState: { name } });
      },
      select(doc: DrawingDocument) {
        change(doc, workspace().documents);
      },
      close(doc: DrawingDocument) {
        const { active, documents } = workspace();
        const index = documents.indexOf(doc);
        if (documents.length < 2 || index < 0) {
          return;
        }
        change(
          active === doc ? (documents[index - 1] ?? documents[1]) : active,
          documents.filter((item) => item !== doc),
          doc,
        );
      },
      add() {
        if (collaborating()) {
          return;
        }
        const doc = new DrawingDocument(owner.crypto.randomUUID());
        change(doc, [...workspace().documents, doc]);
      },
    },
  };
}
