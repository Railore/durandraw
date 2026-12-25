/** @jsxImportSource solid-js */

import { For, Show } from "solid-js";

import { getFontFamilyString } from "@excalidraw/common";

import type { FontFamily } from "@excalidraw/common";

import { getTopPickReorderOffset } from "../TopPicksDnD/topPicksDnD";

import { FontGlyph } from "./FontGlyph.solid";

import type { FontGlyphKind } from "./FontGlyph.solid";
import type { FontPickerDnD } from "./fontTopPicksDnD";

export type FontTopPick = {
  value: FontFamily;
  icon: FontGlyphKind;
  sample: string | null;
  text: string;
  testId: string;
  disabled: boolean;
};

export function FontTopPickButtons(props: {
  picks: readonly FontTopPick[];
  selected: FontFamily | null;
  onSelect: (family: FontFamily) => void;
  dnd: FontPickerDnD | null;
}) {
  const drag = () => props.dnd?.dragState ?? null;
  return (
    <For each={props.picks.map((pick) => pick.value)}>
      {(family, index) => {
        const pick = () => props.picks[index()];
        const offset = () => getTopPickReorderOffset(drag(), index());
        const isSource = () => {
          const origin = drag()?.origin;
          return origin?.kind === "pick" && origin.index === index();
        };
        return (
          <button
            type="button"
            title={pick().text}
            class="top-picks-dnd__pick"
            classList={{
              active: family === props.selected,
              "is-dnd-source": isSource(),
              "is-dnd-target":
                drag()?.origin.kind === "source" &&
                drag()?.overIndex === index(),
              "is-dnd-duplicate": drag()?.duplicateIndex === index(),
            }}
            style={{
              transform: offset() ? `translateX(${offset()}px)` : undefined,
            }}
            disabled={pick().disabled}
            on:click={() => props.onSelect(family)}
            on:pointerdown={(event) =>
              props.dnd?.startPickDrag(event, index(), family)
            }
            data-testid={pick().testId}
            data-top-pick-index={index()}
          >
            <Show
              when={pick().sample !== null}
              fallback={<FontGlyph kind={pick().icon} />}
            >
              <span
                class="FontPicker__top-pick-sample"
                style={{
                  "font-family": getFontFamilyString({ fontFamily: family }),
                }}
              >
                {pick().sample}
              </span>
            </Show>
          </button>
        );
      }}
    </For>
  );
}
