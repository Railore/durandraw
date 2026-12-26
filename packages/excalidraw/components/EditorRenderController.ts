import { throttleRAF } from "@excalidraw/common";
import { batch, createSignal, untrack } from "solid-js";

import type { AppProps, AppState } from "../types";

type StateUpdate<Patch> =
  | ((state: Readonly<AppState>, props: Readonly<AppProps>) => Patch | null)
  | Patch
  | null;

type UpdateState = <Key extends keyof AppState>(
  update: StateUpdate<Pick<AppState, Key> | AppState>,
  callback?: () => void,
) => void;

export type EditorRenderHost = {
  getProps: () => AppProps;
  requestRender: () => void;
  batchUpdates: (update: () => void) => void;
  flushUpdates: (update: () => void) => void;
};

/** Lets the mounted renderer schedule updates while the editor owns its work. */
export class EditorRenderController {
  private readonly committed = createSignal<AppState>();
  private readonly pending: {
    update?: StateUpdate<Partial<AppState>>;
    callback?: () => void;
  }[] = [];
  private prepared?: { state: AppState; count: number };

  protected constructor(private readonly renderHost: EditorRenderHost) {}

  protected initializeState(state: AppState) {
    this.committed[1](state);
  }

  public get props(): AppProps {
    return this.renderHost.getProps();
  }

  public get state(): AppState {
    // Imperative reads must not subscribe an enclosing Solid effect to every
    // editor update. Views can explicitly subscribe to the committed snapshot.
    return this.prepared?.state ?? untrack(this.committed[0])!;
  }

  public readonly readCommittedState = () => this.committed[0]()!;

  public readonly setState: UpdateState = (update, callback) => {
    this.pending.push({ update, callback });
    this.renderHost.requestRender();
  };

  // Keep the queue until the DOM commits. A restarted render must fold the
  // same updates against the last committed state, never against its draft.
  public prepareRender() {
    this.prepared = undefined;
    const count = this.pending.length;
    if (!count) {
      return;
    }
    let state = untrack(this.committed[0])!;
    for (let i = 0; i < count; i++) {
      const { update } = this.pending[i];
      const patch =
        typeof update === "function" ? update(state, this.props) : update;
      if (patch != null) {
        state = { ...state, ...patch };
      }
    }
    this.prepared = { state, count };
  }

  public finishRender(
    prevProps: AppProps,
    commit: (previous: AppState) => void,
  ) {
    const previous = untrack(this.committed[0])!;
    const { state, count } = this.prepared ?? { state: previous, count: 0 };
    this.prepared = undefined;
    const completed = this.pending.splice(0, count);
    batch(() => {
      this.committed[1](state);
      if (
        state !== previous ||
        prevProps !== this.props ||
        completed.some(({ update }) => update === undefined)
      ) {
        commit(previous);
      }
    });
    for (const { callback } of completed) {
      callback?.();
    }
  }

  public requestRender() {
    this.pending.push({});
    this.renderHost.requestRender();
  }

  /** Wrap an input or API callback in the mounted host's update batch. */
  public batchEvent<Args extends unknown[]>(handle: (...args: Args) => void) {
    return (...args: Args) => {
      this.renderHost.batchUpdates(() => handle(...args));
    };
  }

  public batchFrameEvent<Args extends unknown[]>(
    handle: (...args: Args) => void,
    ownerWindow: Window,
  ) {
    return throttleRAF(this.batchEvent(handle), ownerWindow);
  }

  /** Apply edits before the current input handler next reads state or layout. */
  public flushUpdates(update: () => void) {
    this.renderHost.flushUpdates(update);
  }
}
