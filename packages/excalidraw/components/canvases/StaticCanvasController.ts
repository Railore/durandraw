import { frameTime } from "../../remoteTransforms";
import { AnimationController } from "../../renderer/animation";
import {
  cancelStaticSceneThrottle,
  renderStaticScene,
} from "../../renderer/staticScene";

import type { RemoteTransforms } from "../../remoteTransforms";
import type { StaticSceneRenderConfig } from "../../scene/types";

export class StaticCanvasController {
  private readonly animationKey = Symbol("staticSceneTransforms");
  private rendererParams: StaticSceneRenderConfig | null = null;
  private attached = false;

  constructor(private readonly isRenderThrottlingEnabled: () => boolean) {}

  cancelAnimation() {
    AnimationController.cancel(this.animationKey);
  }

  subscribe(remoteTransforms: RemoteTransforms) {
    return remoteTransforms.subscribe(() => {
      this.startTransformLoop(remoteTransforms);
    });
  }

  resize(
    canvas: HTMLCanvasElement,
    width: number,
    height: number,
    scale: number,
  ) {
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = width * scale;
    canvas.height = height * scale;
  }

  update(
    wrapper: HTMLDivElement | null,
    {
      canvas,
      rc,
      scale,
      elementsMap,
      allElementsMap,
      visibleElements,
      renderer,
      appState,
      renderConfig,
    }: StaticSceneRenderConfig,
  ) {
    if (!wrapper) {
      return;
    }

    if (!this.attached) {
      this.attached = true;
      wrapper.replaceChildren(canvas);
      canvas.classList.add("excalidraw__canvas", "static");
    }

    this.rendererParams = {
      canvas,
      rc,
      scale,
      elementsMap,
      allElementsMap,
      visibleElements,
      renderer,
      appState,
      renderConfig,
    };
    if (AnimationController.running(this.animationKey)) {
      // Elements are gliding: the next frame draws the latest scene.
      return;
    }
    renderStaticScene(this.rendererParams, this.isRenderThrottlingEnabled());
  }

  /** Draws the latest scene each frame while remote elements glide. */
  private startTransformLoop(remoteTransforms: RemoteTransforms) {
    const canvas = this.rendererParams?.canvas;
    const ownerDocument = canvas?.ownerDocument;
    if (
      !canvas ||
      !ownerDocument?.defaultView ||
      AnimationController.running(this.animationKey)
    ) {
      return;
    }
    // The animation frame draws the most recent scene, superseding queued paints.
    cancelStaticSceneThrottle(canvas);
    AnimationController.start<{ gliding: true }>(
      this.animationKey,
      ({ state }) => {
        if (!state) {
          // The first call comes at once, outside a frame.
          return { gliding: true };
        }
        if (!this.rendererParams) {
          return undefined;
        }
        const now = frameTime(ownerDocument);
        remoteTransforms.renderOverlays(now);
        renderStaticScene(this.rendererParams, false);
        // The frame showing the final position is the last one.
        return remoteTransforms.isAnimating(now) ? state : undefined;
      },
      ownerDocument.defaultView,
    );
  }
}
