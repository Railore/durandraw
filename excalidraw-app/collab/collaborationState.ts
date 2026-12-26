import { createSignal } from "solid-js";

import type { UserToFollow } from "@excalidraw/excalidraw/types";

import type { CollabAPI } from "./CollabController";

export type CollabErrorIndicator = {
  message: string | null;
  /** Changes when the indicator should animate again. */
  nonce: number;
};

type CollaborationState = {
  api: CollabAPI | null;
  isCollaborating: boolean;
  isOffline: boolean;
  activeRoomLink: string | null;
  userToFollow: UserToFollow | null;
  errorIndicator: CollabErrorIndicator;
};

const [readCollaborationState, setCollaborationState] = createSignal<
  Readonly<CollaborationState>
>({
  api: null,
  isCollaborating: false,
  isOffline: typeof navigator !== "undefined" && !navigator.onLine,
  activeRoomLink: null,
  userToFollow: null,
  errorIndicator: { message: null, nonce: 0 },
});

export const collaborationState = readCollaborationState;

export function updateCollaborationState(update: Partial<CollaborationState>) {
  setCollaborationState((previous) => ({ ...previous, ...update }));
}
