/** @jsxImportSource solid-js */

import { simpleArrowheadPath } from "./actionIconPaths";

const previews = {
  None: (props: { flip: boolean }) => (
    <g
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
      stroke="currentColor"
      opacity={0.3}
      stroke-width={2}
      fill="none"
      stroke-linecap="round"
    >
      <path d="M7,11 H19" />
      <path d="M25,6 L33,16 M33,6 L25,16" />
    </g>
  ),
  Arrow: (props: { flip: boolean }) => (
    <g
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
      stroke="currentColor"
      stroke-width={2}
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d={simpleArrowheadPath} />
    </g>
  ),
  Triangle: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="currentColor"
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
      stroke-linejoin="round"
    >
      <path d="M7,11 H23" stroke-width={2} stroke-linecap="round" />
      <path d="M23,5 L35,11 L23,17 Z" />
    </g>
  ),
  TriangleOutline: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
      stroke-width={2}
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <path d="M7,11 H23" />
      <path d="M23,5 L35,11 L23,17 Z" />
    </g>
  ),
  Circle: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="currentColor"
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
    >
      <path d="M7,11 H25" stroke-width={2} stroke-linecap="round" />
      <circle cx="29" cy="11" r="4" />
    </g>
  ),
  CircleOutline: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
      stroke-width={2}
    >
      <path d="M7,11 H25" stroke-linecap="round" />
      <circle cx="29" cy="11" r="4" />
    </g>
  ),
  Diamond: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="currentColor"
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
      stroke-linejoin="round"
    >
      <path d="M7,11 H21" stroke-width={2} stroke-linecap="round" />
      <path d="M21,11 L28,5 L35,11 L28,17 Z" />
    </g>
  ),
  DiamondOutline: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
      stroke-linejoin="round"
      stroke-width={2}
      stroke-linecap="round"
    >
      <path d="M7,11 H21" />
      <path d="M21,11 L28,5 L35,11 L28,17 Z" />
    </g>
  ),
  Bar: (props: { flip: boolean }) => (
    <g
      transform={props.flip ? "translate(40, 0) scale(-1, 1)" : ""}
      stroke="currentColor"
      stroke-width={2}
      fill="none"
      stroke-linecap="round"
    >
      <path d="M11,11 H31 M31,5 V17" />
    </g>
  ),
  CardinalityOne: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "" : "translate(40, 0) scale(-1, 1)"}
      stroke-linejoin="round"
      stroke-width={2}
    >
      <path d="M35,11 H7 M15,5 V17" />
    </g>
  ),
  CardinalityMany: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "" : "translate(40, 0) scale(-1, 1)"}
      stroke-linejoin="round"
      stroke-width={2}
    >
      <path d="M35,11 H7 M15,11 L7,5 M15,11 L7,17" />
    </g>
  ),
  CardinalityOneOrMany: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "" : "translate(40, 0) scale(-1, 1)"}
      stroke-linejoin="round"
      stroke-width={2}
    >
      <path d="M35,11 H7 M23,5 V17 M15,11 L7,5 M15,11 L7,17" />
    </g>
  ),
  CardinalityExactlyOne: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "" : "translate(40, 0) scale(-1, 1)"}
      stroke-linejoin="round"
      stroke-width={2}
    >
      <path d="M35,11 H7 M15,5 V17 M7,5 V17" />
    </g>
  ),
  CardinalityZeroOrOne: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "" : "translate(40, 0) scale(-1, 1)"}
      stroke-linejoin="round"
      stroke-width={2}
    >
      <path d="M35,11 H19 M11,11 H7 M7,5 V17" />
      <circle cx="15" cy="11" r="4" />
    </g>
  ),
  CardinalityZeroOrMany: (props: { flip: boolean }) => (
    <g
      stroke="currentColor"
      fill="none"
      transform={props.flip ? "" : "translate(40, 0) scale(-1, 1)"}
      stroke-linejoin="round"
      stroke-width={2}
    >
      <path d="M35,11 H27 M19,11 H7 M15,11 L7,5 M15,11 L7,17" />
      <circle cx="23" cy="11" r="4" />
    </g>
  ),
} as const;

export type ArrowheadPreviewName = keyof typeof previews;

export function ArrowheadPreview(props: {
  name: ArrowheadPreviewName;
  flip: boolean;
}) {
  return (
    <svg viewBox="0 0 40 20" aria-hidden="true">
      {previews[props.name]({
        get flip() {
          return props.flip;
        },
      })}
    </svg>
  );
}
