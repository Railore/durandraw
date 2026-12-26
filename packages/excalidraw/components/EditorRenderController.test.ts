import { createRoot, createComputed } from "solid-js";
import { vi } from "vitest";

import { EditorRenderController } from "./EditorRenderController";

import type { AppProps, AppState } from "../types";

const setup = () => {
  const props = { name: "test" } as AppProps;
  const initial = { width: 10, height: 20 } as AppState;
  class Editor extends EditorRenderController {
    constructor() {
      super({
        getProps: () => props,
        requestRender: vi.fn(),
        batchUpdates: (run) => run(),
        flushUpdates: (run) => run(),
      });
      this.initializeState(initial);
    }
  }
  return { editor: new Editor(), props, initial };
};

describe("editor render transactions", () => {
  it("replays a restarted render without publishing or applying updates twice", () => {
    const { editor, props, initial } = setup();
    const calls: string[] = [];
    const dispose = createRoot((dispose) => {
      createComputed(() => {
        calls.push(`width ${editor.readCommittedState().width}`);
      });
      return dispose;
    });
    try {
      editor.setState({ width: 15 }, () => calls.push("first"));
      editor.setState(
        (state, currentProps) => ({
          width: state.width + 1,
          name: currentProps.name ?? null,
        }),
        () => calls.push("second"),
      );
      expect(editor.state).toBe(initial);
      editor.prepareRender();
      editor.prepareRender();
      expect(editor.state).toMatchObject({
        width: 16,
        height: 20,
        name: "test",
      });
      expect(editor.readCommittedState()).toBe(initial);
      editor.finishRender(props, (previous) => {
        expect(previous).toBe(initial);
        calls.push("commit");
      });
      expect(calls).toEqual([
        "width 10",
        "commit",
        "width 16",
        "first",
        "second",
      ]);
    } finally {
      dispose();
    }
  });

  it("leaves layout and commit updates queued for the next render", () => {
    const { editor, props } = setup();
    const callback = vi.fn();
    editor.setState({ width: 30 });
    editor.prepareRender();
    editor.setState({ height: 40 }, callback);
    editor.finishRender(props, () => {
      editor.setState((state) => ({ width: state.height + 1 }));
    });
    expect(editor.state).toMatchObject({ width: 30, height: 20 });
    expect(callback).not.toHaveBeenCalled();
    editor.prepareRender();
    editor.finishRender(props, vi.fn());
    expect(editor.state).toMatchObject({ width: 41, height: 40 });
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("skips null patches without suppressing prop or visual updates", () => {
    const { editor, props } = setup();
    const commit = vi.fn();
    const callback = vi.fn();
    editor.setState(() => null, callback);
    editor.prepareRender();
    editor.finishRender(props, commit);
    expect(commit).not.toHaveBeenCalled();
    expect(callback).toHaveBeenCalledTimes(1);
    editor.requestRender();
    editor.setState(null);
    editor.prepareRender();
    editor.finishRender(props, commit);
    editor.prepareRender();
    editor.finishRender({ ...props }, commit);
    expect(commit).toHaveBeenCalledTimes(2);
  });
});
