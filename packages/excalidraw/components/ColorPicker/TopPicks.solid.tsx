/** @jsxImportSource solid-js */

import { For } from "solid-js";

import {
  applyDarkModeFilter,
  COLOR_OUTLINE_CONTRAST_THRESHOLD,
  isColorDark,
  THEME,
} from "@excalidraw/common";

import type { Theme } from "@excalidraw/element/types";

import { getTopPickReorderOffset } from "../TopPicksDnD/topPicksDnD";

import type { ColorPickerDnD } from "./colorTopPicksDnD";

export function TopPickButtons(props: {
  theme: Theme;
  colors: readonly string[];
  activeColor: string | null;
  dnd: ColorPickerDnD | null;
  onChange: (color: string) => void;
}) {
  const drag = () => props.dnd?.dragState ?? null;
  return (
    <For each={props.colors}>
      {(color, index) => {
        const offset = () => getTopPickReorderOffset(drag(), index());
        const isSource = () => {
          const origin = drag()?.origin;
          return origin?.kind === "pick" && origin.index === index();
        };
        return (
          <button
            type="button"
            class="color-picker__button top-picks-dnd__pick"
            classList={{
              active: color === props.activeColor,
              "is-transparent": color === "transparent" || !color,
              "has-outline": !isColorDark(
                color,
                COLOR_OUTLINE_CONTRAST_THRESHOLD,
              ),
              "is-dnd-source": isSource(),
              "is-dnd-target":
                drag()?.origin.kind === "source" &&
                drag()?.overIndex === index(),
              "is-dnd-duplicate": drag()?.duplicateIndex === index(),
            }}
            style={{
              "--swatch-color": applyDarkModeFilter(
                color,
                props.theme === THEME.DARK,
              ),
              transform: offset() ? `translateX(${offset()}px)` : undefined,
            }}
            title={color}
            on:click={() => props.onChange(color)}
            on:pointerdown={(event) =>
              props.dnd?.startPickDrag(event, index(), color)
            }
            data-testid={`color-top-pick-${color}`}
            data-top-pick-index={index()}
          >
            <div class="color-picker__button-outline" />
          </button>
        );
      }}
    </For>
  );
}
