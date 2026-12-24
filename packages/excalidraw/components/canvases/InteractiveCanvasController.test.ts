import { expect, it, vi } from "vitest";

import { toBrandedType } from "@excalidraw/common";

import { InteractiveCanvasController } from "./InteractiveCanvasController";

import type { InteractiveCanvasRenderInputs } from "./InteractiveCanvasController";

it("defers remote updates to a frame and draws the latest committed scene", () => {
  const unsubscribeCursors = vi.fn();
  const unsubscribeTransforms = vi.fn();
  const subscribeCursors = vi
    .fn<(listener: () => void) => () => void>()
    .mockReturnValue(unsubscribeCursors);
  const subscribeTransforms = vi
    .fn<(listener: () => void) => () => void>()
    .mockReturnValue(unsubscribeTransforms);
  const requestAnimationFrame = vi.fn<Window["requestAnimationFrame"]>(() => 1);
  const cancelAnimationFrame = vi.fn();
  const app = {
    ownerWindow: { requestAnimationFrame, cancelAnimationFrame },
    remoteCursors: { subscribe: subscribeCursors },
    remoteTransforms: { subscribe: subscribeTransforms },
    viewport: { lastPosition: { x: 0, y: 0 } },
  } as unknown as InteractiveCanvasRenderInputs["app"];
  const firstRender = vi.fn();
  const latestRender = vi.fn();
  const inputs: InteractiveCanvasRenderInputs = {
    app,
    // The renderer still reports completion for a null canvas.
    canvas: null,
    elementsMap: toBrandedType<InteractiveCanvasRenderInputs["elementsMap"]>(
      new Map(),
    ),
    visibleElements: [],
    selectedElements: [],
    allElementsMap: toBrandedType<
      InteractiveCanvasRenderInputs["allElementsMap"]
    >(new Map()),
    scale: 1,
    appState: {
      collaborators: new Map(),
    } as InteractiveCanvasRenderInputs["appState"],
    editorInterface: {} as InteractiveCanvasRenderInputs["editorInterface"],
    renderScrollbars: false,
    renderInteractiveSceneCallback: firstRender,
  };
  const controller = new InteractiveCanvasController();
  const unsubscribe = controller.subscribe(app);
  try {
    const onCursors = subscribeCursors.mock.calls[0][0];
    const onTransforms = subscribeTransforms.mock.calls[0][0];

    controller.update(null, inputs);
    onCursors();
    expect(firstRender).not.toHaveBeenCalled();
    expect(requestAnimationFrame).not.toHaveBeenCalled();

    controller.update(null, inputs);
    expect(firstRender).toHaveBeenCalledTimes(1);

    onCursors();
    onTransforms();
    controller.update(null, {
      ...inputs,
      renderInteractiveSceneCallback: latestRender,
    });
    expect(firstRender).toHaveBeenCalledTimes(1);
    expect(latestRender).not.toHaveBeenCalled();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);

    requestAnimationFrame.mock.calls[0][0](16);
    expect(latestRender).toHaveBeenCalledTimes(1);
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);

    onTransforms();
    controller.cancelAnimation();
    expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
  } finally {
    controller.cancelAnimation();
    unsubscribe();
  }
  expect(unsubscribeCursors).toHaveBeenCalledTimes(1);
  expect(unsubscribeTransforms).toHaveBeenCalledTimes(1);
});
