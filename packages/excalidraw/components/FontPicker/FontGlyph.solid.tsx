/** @jsxImportSource solid-js */

import { For } from "solid-js";

import { fontGlyphPaths } from "../actionIconPaths";

export type FontGlyphKind = keyof typeof fontGlyphPaths;

export function FontGlyph(props: { kind: FontGlyphKind }) {
  const size = () =>
    props.kind === "code" || props.kind === "heading" ? 24 : 20;
  return (
    <svg
      viewBox={`0 0 ${size()} ${size()}`}
      aria-hidden="true"
      stroke="currentColor"
      stroke-width={props.kind === "code" ? 1.5 : 1.25}
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <For each={fontGlyphPaths[props.kind]}>{(d) => <path d={d} />}</For>
    </svg>
  );
}
