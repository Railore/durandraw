/** @jsxImportSource solid-js */

import {
  createEffect,
  createMemo,
  For,
  onCleanup,
  onMount,
  Show,
} from "solid-js";

import { getFontFamilyString } from "@excalidraw/common";

import type { FontFamily } from "@excalidraw/common";

import { retryIconPaths } from "../actionIconPaths";
import { createTranslation } from "../createTranslation";

import { FontGlyph } from "./FontGlyph.solid";

import type { FontGlyphKind } from "./FontGlyph.solid";
import type { FontPickerDnD } from "./fontTopPicksDnD";
import type { FontDescriptor } from "./useFontCatalog";

export type FontRow = {
  font: FontDescriptor;
  glyph?: FontGlyphKind;
  sample?: string;
};

function ProviderIconSlot(props: {
  register: (node: HTMLDivElement) => () => void;
}) {
  let node!: HTMLDivElement;
  onMount(() => onCleanup(props.register(node)));
  return <div ref={node} class="dropdown-menu-item__icon" />;
}

export function FontPickerRowsView(props: {
  rows: readonly FontRow[];
  hovered: FontFamily | undefined;
  selected: FontFamily | null;
  onSelect: (family: FontFamily) => void;
  onHover: (family: FontFamily) => void;
  registerRow: (family: FontFamily, node: HTMLButtonElement) => () => void;
  registerProviderIcon: (
    family: FontFamily,
    node: HTMLDivElement,
  ) => () => void;
  dnd: FontPickerDnD | null;
}) {
  const translate = createTranslation();
  const rows = createMemo(() => props.rows);
  const families = createMemo(() => rows().map(({ font }) => font.value));
  const registerRow = createMemo(() => props.registerRow);
  return (
    <For each={families()}>
      {(family, index) => {
        const row = createMemo(() => rows()[index()]);
        const font = () => row().font;
        const selected = createMemo(() => props.selected === family);
        const hovered = createMemo(() => props.hovered === family);
        const unsupported = () => font().status === "unsupported";
        const loading = () => font().status === "loading";
        const fontFamily = getFontFamilyString({ fontFamily: family });
        let button!: HTMLButtonElement;
        createEffect(() => onCleanup(registerRow()(family, button)));

        return (
          <button
            ref={button}
            type="button"
            value={String(family)}
            class="dropdown-menu-item dropdown-menu-item-base"
            classList={{
              "dropdown-menu-item--selected": selected(),
              "dropdown-menu-item--hovered": hovered(),
              "FontPicker__font--failed": font().status === "failed",
              "FontPicker__font--loading": loading(),
              "FontPicker__font--unsupported": unsupported(),
            }}
            title={font().text}
            disabled={unsupported()}
            aria-busy={loading()}
            tabIndex={selected() ? 0 : -1}
            on:click={() => props.onSelect(family)}
            on:mousemove={() => {
              if (!props.dnd?.dragState && !hovered()) {
                props.onHover(family);
              }
            }}
            on:pointerdown={(event) => {
              if (!unsupported()) {
                props.dnd?.startSourceDrag(event, family);
              }
            }}
          >
            <Show
              when={row().glyph || row().sample}
              fallback={
                <ProviderIconSlot
                  register={(node) => props.registerProviderIcon(family, node)}
                />
              }
            >
              <div class="dropdown-menu-item__icon">
                <Show
                  when={row().glyph}
                  fallback={
                    <span
                      class="FontPicker__glyph-icon"
                      style={{ "font-family": fontFamily }}
                    >
                      {row().sample}
                    </span>
                  }
                >
                  {(kind) => <FontGlyph kind={kind()} />}
                </Show>
              </div>
            </Show>
            <div
              class="dropdown-menu-item__text"
              style={{ "font-family": fontFamily }}
            >
              <span
                style={{
                  "text-overflow": "ellipsis",
                  overflow: "hidden",
                  "white-space": "nowrap",
                }}
              >
                {font().text}
              </span>
            </div>
            <Show
              when={loading() || font().status === "failed"}
              fallback={
                <Show when={font().deprecated}>
                  <div class="dropdown-menu-item__badge">
                    <div class="DropDownMenuItemBadge FontPicker__font-badge">
                      {translate()("fontList.badge.old")}
                    </div>
                  </div>
                </Show>
              }
            >
              <div class="dropdown-menu-item__badge">
                <span
                  class="FontPicker__retry-icon"
                  classList={{ "FontPicker__retry-icon--loading": loading() }}
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    {retryIconPaths.map((d) => (
                      <path d={d} />
                    ))}
                  </svg>
                </span>
              </div>
            </Show>
          </button>
        );
      }}
    </For>
  );
}
