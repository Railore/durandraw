/** @jsxImportSource solid-js */

import {
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  Show,
} from "solid-js";

import { THEME } from "@excalidraw/common";

import type { Theme } from "@excalidraw/element/types";

import { SpinnerView } from "./Spinner.solid";
import { createTranslation } from "./createTranslation";

export function LoadingMessageView(props: {
  delay?: number;
  theme?: Theme;
  ownerWindow?: Window;
}) {
  const translate = createTranslation();
  const delay = createMemo(() => props.delay);
  const readWindow = createMemo(() => props.ownerWindow);
  const [waiting, setWaiting] = createSignal(!!delay());

  createEffect(() => {
    const duration = delay();
    const ownerWindow = readWindow();
    if (!duration || !ownerWindow) {
      setWaiting(false);
      return;
    }
    const timer = ownerWindow.setTimeout(() => setWaiting(false), duration);
    onCleanup(() => ownerWindow.clearTimeout(timer));
  });

  return (
    <Show when={!waiting()}>
      <div
        class="LoadingMessage"
        classList={{ "LoadingMessage--dark": props.theme === THEME.DARK }}
      >
        <div>
          <SpinnerView />
        </div>
        <div class="LoadingMessage-text">
          {translate()("labels.loadingScene")}
        </div>
      </div>
    </Show>
  );
}
