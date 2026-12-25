/** @jsxImportSource solid-js */

import { createEffect, createSignal, on, Show } from "solid-js";

import { KEYS, normalizeInputColor } from "@excalidraw/common";

import { getShortcutKey } from "../../shortcut";
import { createTranslation } from "../createTranslation";
import { eyeDropperIconSvgPaths } from "../actionIconPaths";

export function ColorInputView(props: {
  color: string;
  onChange: (color: string) => void;
  label: string;
  placeholder?: string;
  focusHex: boolean;
  onFocusHex: () => void;
  showEyeDropper: boolean;
  eyeDropperActive: boolean;
  toggleEyeDropper: () => void;
}) {
  const translate = createTranslation();
  const [draft, setDraft] = createSignal(props.color);
  const [error, setError] = createSignal<
    "colorPicker.invalidHexLength" | "colorPicker.invalidColor" | null
  >(null);
  let input!: HTMLInputElement;
  let eyeDropper: HTMLDivElement | undefined;
  createEffect(on(() => props.color, setDraft));
  createEffect(() => {
    if (props.focusHex) {
      input.focus();
    }
  });

  const changeColor = (inputValue: string) => {
    const value = inputValue.toLowerCase().trim();
    const color = normalizeInputColor(value);
    setError(
      color || !value
        ? null
        : /^#?[0-9a-f]+$/.test(value)
          ? "colorPicker.invalidHexLength"
          : "colorPicker.invalidColor",
    );
    setDraft(value);
    if (color) {
      props.onChange(color);
    }
  };

  return (
    <div class="color-picker__input-label-container">
      <div
        class="color-picker__input-label"
        classList={{ "has-error": !!error() }}
      >
        <div class="color-picker__input-hash">#</div>
        <input
          ref={input}
          style={{ border: 0, padding: 0 }}
          spellcheck={false}
          class="color-picker-input"
          aria-label={props.label}
          aria-invalid={!!error()}
          onInput={(event) => changeColor(event.currentTarget.value)}
          value={(draft() || "").replace(/^#/, "")}
          onBlur={() => {
            setDraft(props.color);
            setError(null);
          }}
          tabIndex={-1}
          onFocus={() => {
            if (!props.focusHex) {
              props.onFocusHex();
            }
          }}
          on:keydown={(event) => {
            if (event.key === KEYS.TAB) {
              return;
            }
            if (event.key === KEYS.ESCAPE && props.showEyeDropper) {
              eyeDropper?.focus();
            }
            event.stopPropagation();
          }}
          placeholder={props.placeholder}
        />
        <Show when={props.showEyeDropper}>
          <div
            style={{
              width: "1px",
              height: "1.25rem",
              "background-color": "var(--default-border-color)",
            }}
          />
          <div
            ref={eyeDropper}
            class="excalidraw-eye-dropper-trigger"
            classList={{ selected: props.eyeDropperActive }}
            onClick={() => props.toggleEyeDropper()}
            title={`${translate()("labels.eyeDropper")} — ${KEYS.I.toLocaleUpperCase()} or ${getShortcutKey("Alt")} `}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              stroke-width="1.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              {eyeDropperIconSvgPaths.map((d) => (
                <path d={d} />
              ))}
            </svg>
          </div>
        </Show>
      </div>
      <Show when={error()}>
        {(message) => (
          <div class="color-picker__error-message" role="alert">
            {translate()(message())}
          </div>
        )}
      </Show>
    </div>
  );
}
