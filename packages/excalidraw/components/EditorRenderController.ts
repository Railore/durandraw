import { throttleRAF } from "@excalidraw/common";

import type { AppProps, AppState } from "../types";

type UpdateState = <Key extends keyof AppState>(
  update:
    | ((
        state: Readonly<AppState>,
        props: Readonly<AppProps>,
      ) => Pick<AppState, Key> | AppState | null)
    | Pick<AppState, Key>
    | AppState
    | null,
  callback?: () => void,
) => void;

export type EditorRenderHost = {
  getProps: () => AppProps;
  getState: () => AppState | null | undefined;
  setState: UpdateState;
  requestRender: () => void;
  batchUpdates: (update: () => void) => void;
  flushUpdates: (update: () => void) => void;
};

/** Lets the mounted renderer schedule updates while the editor owns its work. */
export class EditorRenderController {
  private initialState!: AppState;

  protected constructor(private readonly renderHost: EditorRenderHost) {}

  protected initializeState(state: AppState) {
    this.initialState = state;
  }

  public get props(): AppProps {
    return this.renderHost.getProps();
  }

  public get state(): AppState {
    return this.renderHost.getState() ?? this.initialState;
  }

  public readonly setState: UpdateState = (update, callback) =>
    this.renderHost.setState(update, callback);

  public requestRender() {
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
