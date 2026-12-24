import { AnimationController } from "../../renderer/animation";
import { getSelectionColor } from "../../renderer/helpers";
import { renderInteractiveScene } from "../../renderer/interactiveScene";

import type {
  InteractiveCanvasRenderConfig,
  InteractiveSceneRenderAnimationState,
  InteractiveSceneRenderConfig,
} from "../../scene/types";
import type { AppClassProperties } from "../../types";

type InteractiveSceneParams = Omit<
  InteractiveSceneRenderConfig,
  "animationState" | "deltaTime"
>;

export type InteractiveCanvasRenderInputs = Omit<
  InteractiveSceneParams,
  "renderConfig" | "callback"
> & {
  renderScrollbars: boolean;
  renderInteractiveSceneCallback: InteractiveSceneRenderConfig["callback"];
};

export class InteractiveCanvasController {
  private readonly animationKey = Symbol("interactiveSceneAnimation");
  private rendererParams: InteractiveSceneParams | null = null;
  private hasCommitted = false;

  cancelAnimation() {
    AnimationController.cancel(this.animationKey);
  }

  subscribe(app: AppClassProperties) {
    // Remote cursors and selection outlines animate independently of commits.
    const onRemoteUpdate = () => this.startRenderLoop(app.ownerWindow, true);
    const unsubscribeCursors = app.remoteCursors.subscribe(onRemoteUpdate);
    const unsubscribeTransforms =
      app.remoteTransforms.subscribe(onRemoteUpdate);
    return () => {
      unsubscribeCursors();
      unsubscribeTransforms();
    };
  }

  update(
    container: HTMLDivElement | null,
    {
      app,
      canvas,
      elementsMap,
      visibleElements,
      selectedElements,
      allElementsMap,
      scale,
      appState,
      renderScrollbars,
      editorInterface,
      renderInteractiveSceneCallback,
    }: InteractiveCanvasRenderInputs,
  ) {
    if (!this.hasCommitted) {
      // The first commit installs the canvas ref; draw from a subsequent commit.
      this.hasCommitted = true;
      return;
    }

    const remoteSelectedElementIds: InteractiveCanvasRenderConfig["remoteSelectedElementIds"] =
      new Map();

    appState.collaborators.forEach((user, socketId) => {
      if (user.selectedElementIds) {
        for (const id of Object.keys(user.selectedElementIds)) {
          if (!remoteSelectedElementIds.has(id)) {
            remoteSelectedElementIds.set(id, []);
          }
          remoteSelectedElementIds.get(id)!.push(socketId);
        }
      }
    });

    const selectionColor = getSelectionColor(container);

    this.rendererParams = {
      app,
      canvas,
      elementsMap,
      visibleElements,
      selectedElements,
      allElementsMap,
      scale,
      appState,
      renderConfig: {
        remoteSelectedElementIds,
        selectionColor,
        renderScrollbars,
        // NOTE not memoized on so we don't rerender on cursor move
        lastViewportPosition: app.viewport.lastPosition,
      },
      editorInterface,
      callback: renderInteractiveSceneCallback,
    };

    this.startRenderLoop(app.ownerWindow);
  }

  private startRenderLoop(
    ownerWindow: AppClassProperties["ownerWindow"],
    deferFirstFrame = false,
  ) {
    if (
      !this.rendererParams ||
      AnimationController.running(this.animationKey)
    ) {
      return;
    }
    AnimationController.start<InteractiveSceneRenderAnimationState>(
      this.animationKey,
      ({ deltaTime, state }) => {
        // start() calls back synchronously. A pointer and the change it made
        // arrive in one task: don't advance playback between the two, before
        // we know how long the element (and its cursor) should glide.
        if (!state && deferFirstFrame) {
          return { bindingHighlight: undefined };
        }
        const nextAnimationState = renderInteractiveScene({
          ...this.rendererParams!,
          deltaTime,
          animationState: state,
        }).animationState;

        if (nextAnimationState) {
          for (const key in nextAnimationState) {
            if (
              nextAnimationState[
                key as keyof InteractiveSceneRenderAnimationState
              ] !== undefined
            ) {
              return nextAnimationState;
            }
          }
        }

        return undefined;
      },
      ownerWindow,
    );
  }
}
