import { clearAppStateForLocalStorage } from "@excalidraw/excalidraw/appState";

import type {
  ExcalidrawImperativeAPI,
  ExcalidrawInitialDataState,
  ExcalidrawInitialState,
} from "@excalidraw/excalidraw/types";

import { DrawingStorage } from "./LocalData";

// A document lives for the lifetime of a tab. Only the active one has an
// editor. File handles, deleted elements and undo entries stay in memory;
// the portable drawing and browser draft formats remain unchanged.
export class DrawingDocument {
  readonly storage: DrawingStorage;
  api: ExcalidrawImperativeAPI | null = null;
  scene?: ExcalidrawInitialDataState;
  initialState?: ExcalidrawInitialState;
  name = "";

  constructor(readonly id: string) {
    this.storage = new DrawingStorage(id);
    try {
      this.name =
        JSON.parse(localStorage.getItem(this.storage.keys.state) || "{}")
          ?.name || "";
    } catch {
      // The editor can still open a drawing without a saved title.
    }
  }

  suspend() {
    const api = this.api;
    if (api && !api.getAppState().isLoading) {
      const state = api.getAppState();
      this.scene = {
        elements: api.getSceneElementsIncludingDeleted(),
        files: api.getFiles(),
        appState: {
          ...clearAppStateForLocalStorage(state),
          fileHandle: state.fileHandle,
        },
      };
      this.initialState = { history: api.history.snapshot() };
    }
    this.storage.flushSave();
    this.api = null;
  }

  activate() {
    if (this.scene && this.storage.versions.isNewer("dataVersion")) {
      // A newer scene from another window cannot reuse our local undo stack.
      this.scene = undefined;
      this.initialState = undefined;
    }
  }

  discard(owner: Window) {
    this.storage.cancelSave();
    this.api = null;
    const { elements, state, filesVersion, dataVersion, database } =
      this.storage.keys;
    for (const key of [elements, state, filesVersion, dataVersion]) {
      owner.localStorage.removeItem(key);
    }
    owner.indexedDB.deleteDatabase(database);
  }
}
