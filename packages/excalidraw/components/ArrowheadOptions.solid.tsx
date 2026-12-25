/** @jsxImportSource solid-js */

import { createEffect, createMemo, Index, onCleanup, Show } from "solid-js";

import type { Arrowhead } from "@excalidraw/element/types";

import { ArrowheadPreview } from "./ArrowheadPreview.solid";

import type { ArrowheadPreviewName } from "./ArrowheadPreview.solid";

export type ArrowheadOption = {
  value: Arrowhead | null;
  text: string;
  icon: ArrowheadPreviewName;
  keyBinding: string | null;
};

export function ArrowheadOptions(props: {
  options: readonly ArrowheadOption[];
  value: Arrowhead | null;
  flip: boolean;
  onChange: (value: Arrowhead | null) => void;
}) {
  return (
    <div class="picker-content">
      <Index each={props.options}>
        {(option) => {
          let button!: HTMLButtonElement;
          const active = createMemo(() => props.value === option().value);
          createEffect(() => {
            if (active()) {
              const win = button.ownerDocument.defaultView;
              // Let the popover finish its initial autofocus first.
              const timer = win?.setTimeout(() => button.focus(), 0);
              onCleanup(() => win?.clearTimeout(timer));
            }
          });
          return (
            <button
              ref={button}
              type="button"
              class="picker-option"
              classList={{ active: active() }}
              onClick={() => props.onChange(option().value)}
              title={
                option().keyBinding
                  ? `${option().text} — ${option().keyBinding?.toUpperCase()}`
                  : option().text
              }
              aria-label={option().text || "none"}
              aria-keyshortcuts={option().keyBinding || undefined}
              aria-pressed={active()}
            >
              <ArrowheadPreview name={option().icon} flip={props.flip} />
              <Show when={option().keyBinding}>
                {(binding) => (
                  <span class="picker-keybinding">{binding()}</span>
                )}
              </Show>
            </button>
          );
        }}
      </Index>
    </div>
  );
}
