/** @jsxImportSource solid-js */

import { createEffect, createMemo, Index, Show } from "solid-js";

import { applyDarkModeFilter, isColorDark, THEME } from "@excalidraw/common";

import type { Theme } from "@excalidraw/element/types";

export type ColorSwatch = {
  color: string;
  label: string;
  title: string;
  testId?: string;
  keyLabel?: string | number;
  outline?: boolean;
  active: boolean;
  transparent?: boolean;
};

export function ColorSwatches(props: {
  swatches: readonly (ColorSwatch | null)[];
  theme: Theme;
  focusSelected: boolean;
  shades?: boolean;
  onChange: (color: string) => void;
  onPointerDown?: (event: PointerEvent, color: string) => void;
}) {
  return (
    <div
      class="color-picker-content--default"
      classList={{ shades: props.shades }}
    >
      <Index each={props.swatches}>
        {(entry) => (
          <Show
            when={entry()}
            fallback={
              <div
                class="color-picker__button color-picker__button--large"
                style={{ visibility: "hidden" }}
                aria-hidden="true"
              />
            }
          >
            {(swatch) => {
              let button!: HTMLButtonElement;
              const focus = createMemo(
                () => props.focusSelected && swatch().active,
              );
              createEffect(() => {
                if (focus()) {
                  button.focus();
                }
              });
              const displayColor = () =>
                applyDarkModeFilter(swatch().color, props.theme === THEME.DARK);
              return (
                <button
                  ref={button}
                  type="button"
                  tabIndex={-1}
                  class="color-picker__button color-picker__button--large"
                  classList={{
                    active: swatch().active,
                    "has-outline": swatch().outline,
                    "is-transparent": swatch().transparent,
                  }}
                  title={swatch().title}
                  aria-label={swatch().label}
                  data-testid={swatch().testId}
                  style={{ "--swatch-color": displayColor() }}
                  on:click={() => props.onChange(swatch().color)}
                  on:pointerdown={(event) =>
                    props.onPointerDown?.(event, swatch().color)
                  }
                >
                  <div class="color-picker__button-outline" />
                  <Show when={swatch().keyLabel}>
                    {(keyLabel) => (
                      <div
                        class="color-picker__button__hotkey-label"
                        style={{
                          color: isColorDark(displayColor()) ? "#fff" : "#000",
                        }}
                      >
                        {props.shades && "⇧"}
                        {keyLabel()}
                      </div>
                    )}
                  </Show>
                </button>
              );
            }}
          </Show>
        )}
      </Index>
    </div>
  );
}
