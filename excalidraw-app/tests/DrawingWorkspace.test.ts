import { createRoot } from "solid-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createDrawingWorkspace } from "../data/DrawingWorkspace";

const key = "excalidraw-open-drawings";

describe("drawing workspace", () => {
  beforeEach(() => localStorage.clear());

  it("restores documents and active identity from storage", () => {
    const id = "12345678-1234-1234-1234-123456789abc";
    localStorage.setItem(key, JSON.stringify({ ids: ["", id], active: id }));
    createRoot((dispose) => {
      const workspace = createDrawingWorkspace(window).controls;
      expect(workspace.documents.map((doc) => doc.id)).toEqual(["", id]);
      expect(workspace.active).toBe(workspace.documents[1]);
      dispose();
    });
  });

  it("reacts to rename and changes active identity on add/select", () => {
    createRoot((dispose) => {
      const state = createDrawingWorkspace(window);
      const controls = state.controls;
      const original = controls.active;
      state.rename(original, "Named");
      expect(controls.activeName).toBe("Named");
      controls.add();
      const added = controls.active;
      expect(added).not.toBe(original);
      expect(JSON.parse(localStorage.getItem(key)!).active).toBe(added.id);
      controls.select(original);
      expect(controls.active).toBe(original);
      dispose();
    });
  });

  it("locks collaboration changes and handles confirmed or cancelled close", () => {
    createRoot((dispose) => {
      const state = createDrawingWorkspace(window);
      const controls = state.controls;
      controls.add();
      const added = controls.active;
      state.setCollaborating(true);
      controls.close(added);
      expect(controls.active).toBe(added);
      state.setCollaborating(false);
      const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
      controls.close(added);
      expect(controls.active).toBe(added);
      confirm.mockReturnValue(true);
      controls.close(added);
      expect(controls.active).not.toBe(added);
      expect(controls.documents).not.toContain(added);
      dispose();
    });
  });

  it("reports storage errors without changing active identity", () => {
    createRoot((dispose) => {
      const controls = createDrawingWorkspace(window).controls;
      const active = controls.active;
      const setItem = vi
        .spyOn(window.localStorage, "setItem")
        .mockImplementation(() => {
          throw new Error("quota");
        });
      controls.add();
      expect(controls.active).toBe(active);
      expect(controls.storageError).toBe(true);
      setItem.mockRestore();
      dispose();
    });
  });

  it("uses actual Solid signals for collaboration and active name", () => {
    createRoot((dispose) => {
      const state = createDrawingWorkspace(window);
      const controls = state.controls;
      state.setCollaborating(true);
      expect(controls.collaborating).toBe(true);
      state.rename(controls.active, "Signal title");
      expect(controls.activeName).toBe("Signal title");
      dispose();
    });
  });
});
