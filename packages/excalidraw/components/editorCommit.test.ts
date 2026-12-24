import { vi } from "vitest";

import { toBrandedType } from "@excalidraw/common";

import type {
  OrderedExcalidrawElement,
  SceneElementsMap,
} from "@excalidraw/element/types";

import { commitEditorUpdate } from "./editorCommit";

import type { AppProps, AppState, BinaryFiles } from "../types";

const setup = () => {
  const calls: string[] = [];
  const elements: readonly OrderedExcalidrawElement[] = [];
  const elementsMap = toBrandedType<SceneElementsMap>(new Map());
  const onChange = vi.fn<NonNullable<AppProps["onChange"]>>(() => {
    calls.push("onChange");
  });
  const current = {
    props: { onChange: onChange as AppProps["onChange"] } as AppProps,
    state: { isLoading: false } as AppState,
    files: {} as BinaryFiles,
  };
  const update = {
    prevProps: current.props,
    prevState: current.state,
    renderOverridesUpdatePending: false,
    getProps: () => current.props,
    getState: () => current.state,
    getFiles: () => current.files,
    updateFontProps: vi.fn((_prevProps: AppProps) => {
      calls.push("font props");
    }),
    prepare: () => {
      calls.push("prepare");
      return { elements, elementsMap };
    },
    commitStore: vi.fn((_elementsMap: SceneElementsMap, _state: AppState) => {
      calls.push("store");
    }),
    updateFontState: vi.fn((_prevState: AppState) => {
      calls.push("font state");
    }),
    emitChange: vi.fn<NonNullable<AppProps["onChange"]>>(() => {
      calls.push("emit");
    }),
  };
  return { calls, current, elements, elementsMap, onChange, update };
};

describe("commitEditorUpdate", () => {
  it("commits before updating font state and notifying change consumers", () => {
    const { calls, current, elements, elementsMap, onChange, update } = setup();
    const beforeCommit = { ...current.state, scrollX: 10 };
    const afterFontUpdate = { ...current.state, scrollX: 20 };
    const afterOnChange = { ...current.state, scrollX: 30 };
    const beforeOnChangeFiles = current.files;
    const afterOnChangeFiles: BinaryFiles = {};
    const prepare = update.prepare;
    update.prepare = () => {
      current.state = beforeCommit;
      return prepare();
    };
    update.updateFontState.mockImplementation(() => {
      calls.push("font state");
      current.state = afterFontUpdate;
    });
    onChange.mockImplementation(() => {
      calls.push("onChange");
      current.state = afterOnChange;
      current.files = afterOnChangeFiles;
    });

    commitEditorUpdate(update);

    expect(calls).toEqual([
      "font props",
      "prepare",
      "store",
      "font state",
      "onChange",
      "emit",
    ]);
    expect(update.updateFontProps).toHaveBeenCalledWith(update.prevProps);
    expect(update.commitStore).toHaveBeenCalledWith(elementsMap, beforeCommit);
    expect(update.updateFontState).toHaveBeenCalledWith(update.prevState);
    expect(onChange).toHaveBeenCalledWith(
      elements,
      afterFontUpdate,
      beforeOnChangeFiles,
    );
    expect(update.emitChange).toHaveBeenCalledWith(
      elements,
      afterOnChange,
      afterOnChangeFiles,
    );
    expect(onChange.mock.calls[0][2]).toBe(beforeOnChangeFiles);
    expect(update.emitChange.mock.calls[0][2]).toBe(afterOnChangeFiles);
  });

  it("commits and updates fonts without notifying consumers while loading", () => {
    const { calls, current, update } = setup();
    current.state = { ...current.state, isLoading: true };

    commitEditorUpdate(update);

    expect(calls).toEqual(["font props", "prepare", "store", "font state"]);
  });

  it("skips a render override with unchanged props and state", () => {
    const { calls, update } = setup();
    update.renderOverridesUpdatePending = true;

    commitEditorUpdate(update);

    expect(calls).toEqual([]);
  });

  it.each(["props", "state"] as const)(
    "still commits a render override batched with changed %s",
    (changed) => {
      const { current, update } = setup();
      update.renderOverridesUpdatePending = true;
      if (changed === "props") {
        current.props = { ...current.props };
      } else {
        current.state = { ...current.state };
      }

      commitEditorUpdate(update);

      expect(update.commitStore).toHaveBeenCalledTimes(1);
      expect(update.emitChange).toHaveBeenCalledTimes(1);
    },
  );
});
