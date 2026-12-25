/** @jsxImportSource solid-js */

import { arrowPaths } from "./actionIconPaths";

import type { JSX } from "solid-js";

function StyleIcon(props: { size: 20 | 24; children: JSX.Element }) {
  return (
    <svg
      aria-hidden="true"
      role="img"
      viewBox={`0 0 ${props.size} ${props.size}`}
      fill="none"
      stroke="currentColor"
      stroke-width={props.size === 24 ? 2 : undefined}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {props.children}
    </svg>
  );
}

// Each field mounts its own SVG nodes. Only the selected value and labels change.
export const styleIcons = {
  StrokeWidthBaseIcon: () => (
    <StyleIcon size={20}>
      <path
        d="M4.167 10h11.666"
        stroke="currentColor"
        stroke-width="1.25"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </StyleIcon>
  ),
  StrokeWidthBoldIcon: () => (
    <StyleIcon size={20}>
      <path
        d="M5 10h10"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </StyleIcon>
  ),
  StrokeWidthExtraBoldIcon: () => (
    <StyleIcon size={20}>
      <path
        d="M5 10h10"
        stroke="currentColor"
        stroke-width="3.75"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </StyleIcon>
  ),
  SloppinessArchitectIcon: () => (
    <StyleIcon size={20}>
      <path
        d="M2.5 12.038c1.655-.885 5.9-3.292 8.568-4.354 2.668-1.063.101 2.821 1.32 3.104 1.218.283 5.112-1.814 5.112-1.814"
        stroke-width="1.25"
      />
    </StyleIcon>
  ),
  SloppinessArtistIcon: () => (
    <StyleIcon size={20}>
      <path
        d="M2.5 12.563c1.655-.886 5.9-3.293 8.568-4.355 2.668-1.062.101 2.822 1.32 3.105 1.218.283 5.112-1.814 5.112-1.814m-13.469 2.23c2.963-1.586 6.13-5.62 7.468-4.998 1.338.623-1.153 4.11-.132 5.595 1.02 1.487 6.133-1.43 6.133-1.43"
        stroke-width="1.25"
      />
    </StyleIcon>
  ),
  SloppinessCartoonistIcon: () => (
    <StyleIcon size={20}>
      <path
        d="M2.5 11.936c1.737-.879 8.627-5.346 10.42-5.268 1.795.078-.418 5.138.345 5.736.763.598 3.53-1.789 4.235-2.147M2.929 9.788c1.164-.519 5.47-3.28 6.987-3.114 1.519.165 1 3.827 2.121 4.109 1.122.281 3.839-2.016 4.606-2.42"
        stroke-width="1.25"
      />
    </StyleIcon>
  ),
  StrokeStyleDashedIcon: () => (
    <StyleIcon size={24}>
      <g stroke-width="2">
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M5 12h2" />
        <path d="M17 12h2" />
        <path d="M11 12h2" />
      </g>
    </StyleIcon>
  ),
  // tabler-icons: line-dotted
  StrokeStyleDottedIcon: () => (
    <StyleIcon size={24}>
      <g stroke-width="2">
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M4 12v.01" />
        <path d="M8 12v.01" />
        <path d="M12 12v.01" />
        <path d="M16 12v.01" />
        <path d="M20 12v.01" />
      </g>
    </StyleIcon>
  ),
  FontSizeSmallIcon: () => (
    <StyleIcon size={20}>
      <g>
        <path
          d="M14.167 6.667a3.333 3.333 0 0 0-3.334-3.334H9.167a3.333 3.333 0 0 0 0 6.667h1.666a3.333 3.333 0 0 1 0 6.667H9.167a3.333 3.333 0 0 1-3.334-3.334"
          stroke="currentColor"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </StyleIcon>
  ),
  FontSizeMediumIcon: () => (
    <StyleIcon size={20}>
      <g>
        <path
          d="M5 16.667V3.333L10 15l5-11.667v13.334"
          stroke="currentColor"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </StyleIcon>
  ),
  FontSizeLargeIcon: () => (
    <StyleIcon size={20}>
      <g>
        <path
          d="M5.833 3.333v13.334h8.334"
          stroke="currentColor"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </StyleIcon>
  ),
  FontSizeExtraLargeIcon: () => (
    <StyleIcon size={20}>
      <path
        d="m1.667 3.333 6.666 13.334M8.333 3.333 1.667 16.667M11.667 3.333v13.334h6.666"
        stroke="currentColor"
        stroke-width="1.25"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </StyleIcon>
  ),
  TextAlignLeftIcon: () => (
    <StyleIcon size={24}>
      <g
        stroke="currentColor"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width={2}
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <line x1="4" y1="8" x2="20" y2="8" />
        <line x1="4" y1="12" x2="12" y2="12" />
        <line x1="4" y1="16" x2="16" y2="16" />
      </g>
    </StyleIcon>
  ),
  TextAlignCenterIcon: () => (
    <StyleIcon size={24}>
      <g
        stroke="currentColor"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <line x1="4" y1="8" x2="20" y2="8" />
        <line x1="8" y1="12" x2="16" y2="12" />
        <line x1="6" y1="16" x2="18" y2="16" />
      </g>
    </StyleIcon>
  ),
  TextAlignRightIcon: () => (
    <StyleIcon size={24}>
      <g
        stroke="currentColor"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <line x1="4" y1="8" x2="20" y2="8" />
        <line x1="10" y1="12" x2="20" y2="12" />
        <line x1="8" y1="16" x2="20" y2="16" />
      </g>
    </StyleIcon>
  ),
  TextAlignTopIcon: () => (
    <StyleIcon size={24}>
      <g
        stroke-width="1.5"
        stroke="currentColor"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <line x1="4" y1="4" x2="20" y2="4" />
        <rect x="9" y="8" width="6" height="12" rx="2" />
      </g>
    </StyleIcon>
  ),
  TextAlignMiddleIcon: () => (
    <StyleIcon size={24}>
      <g
        stroke-width="1.5"
        stroke="currentColor"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <line x1="4" y1="12" x2="9" y2="12" />
        <line x1="15" y1="12" x2="20" y2="12" />
        <rect x="9" y="6" width="6" height="12" rx="2" />
      </g>
    </StyleIcon>
  ),
  TextAlignBottomIcon: () => (
    <StyleIcon size={24}>
      <g
        stroke-width="2"
        stroke="currentColor"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <line x1="4" y1="20" x2="20" y2="20" />
        <rect x="9" y="4" width="6" height="12" rx="2"></rect>
      </g>
    </StyleIcon>
  ),
  sharpArrowIcon: () => (
    <StyleIcon size={24}>
      {arrowPaths.sharpArrowIcon.map((d) => (
        <path d={d} />
      ))}
    </StyleIcon>
  ),
  roundArrowIcon: () => (
    <StyleIcon size={24}>
      {arrowPaths.roundArrowIcon.map((d) => (
        <path d={d} />
      ))}
    </StyleIcon>
  ),
  elbowArrowIcon: () => (
    <StyleIcon size={24}>
      {arrowPaths.elbowArrowIcon.map((d) => (
        <path d={d} />
      ))}
    </StyleIcon>
  ),
  EdgeSharpIcon: () => (
    <StyleIcon size={20}>
      <g stroke-width="1.5">
        <path d="M3.33334 9.99998V6.66665C3.33334 6.04326 3.33403 4.9332 3.33539 3.33646C4.95233 3.33436 6.06276 3.33331 6.66668 3.33331H10" />
        <path d="M13.3333 3.33331V3.34331" />
        <path d="M16.6667 3.33331V3.34331" />
        <path d="M16.6667 6.66669V6.67669" />
        <path d="M16.6667 10V10.01" />
        <path d="M3.33334 13.3333V13.3433" />
        <path d="M16.6667 13.3333V13.3433" />
        <path d="M3.33334 16.6667V16.6767" />
        <path d="M6.66666 16.6667V16.6767" />
        <path d="M10 16.6667V16.6767" />
        <path d="M13.3333 16.6667V16.6767" />
        <path d="M16.6667 16.6667V16.6767" />
      </g>
    </StyleIcon>
  ),
  // tabler-icons: border-radius
  EdgeRoundIcon: () => (
    <StyleIcon size={24}>
      <g
        stroke-width="1.5"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M4 12v-4a4 4 0 0 1 4 -4h4" />
        <line x1="16" y1="4" x2="16" y2="4.01" />
        <line x1="20" y1="4" x2="20" y2="4.01" />
        <line x1="20" y1="8" x2="20" y2="8.01" />
        <line x1="20" y1="12" x2="20" y2="12.01" />
        <line x1="4" y1="16" x2="4" y2="16.01" />
        <line x1="20" y1="16" x2="20" y2="16.01" />
        <line x1="4" y1="20" x2="4" y2="20.01" />
        <line x1="8" y1="20" x2="8" y2="20.01" />
        <line x1="12" y1="20" x2="12" y2="20.01" />
        <line x1="16" y1="20" x2="16" y2="20.01" />
        <line x1="20" y1="20" x2="20" y2="20.01" />
      </g>
    </StyleIcon>
  ),
  FillHachureIcon: () => (
    <StyleIcon size={20}>
      <path
        d="M5.879 2.625h8.242a3.254 3.254 0 0 1 3.254 3.254v8.242a3.254 3.254 0 0 1-3.254 3.254H5.88a3.254 3.254 0 0 1-3.254-3.254V5.88a3.254 3.254 0 0 1 3.254-3.254Z"
        stroke="currentColor"
        stroke-width="1.25"
      />
      <mask
        id="FillHachureIcon"
        style={{ "mask-type": "alpha" }}
        maskUnits="userSpaceOnUse"
        x={2}
        y={2}
        width={16}
        height={16}
      >
        <path
          d="M5.879 2.625h8.242a3.254 3.254 0 0 1 3.254 3.254v8.242a3.254 3.254 0 0 1-3.254 3.254H5.88a3.254 3.254 0 0 1-3.254-3.254V5.88a3.254 3.254 0 0 1 3.254-3.254Z"
          fill="currentColor"
          stroke="currentColor"
          stroke-width="1.25"
        />
      </mask>
      <g mask="url(#FillHachureIcon)">
        <path
          d="M2.258 15.156 15.156 2.258M7.324 20.222 20.222 7.325m-20.444 5.35L12.675-.222m-8.157 18.34L17.416 5.22"
          stroke="currentColor"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </StyleIcon>
  ),
  FillCrossHatchIcon: () => (
    <StyleIcon size={20}>
      <g>
        <path
          d="M5.879 2.625h8.242a3.254 3.254 0 0 1 3.254 3.254v8.242a3.254 3.254 0 0 1-3.254 3.254H5.88a3.254 3.254 0 0 1-3.254-3.254V5.88a3.254 3.254 0 0 1 3.254-3.254Z"
          stroke="currentColor"
          stroke-width="1.25"
        />
        <mask
          id="FillCrossHatchIcon"
          style={{ "mask-type": "alpha" }}
          maskUnits="userSpaceOnUse"
          x={-1}
          y={-1}
          width={22}
          height={22}
        >
          <path
            d="M2.426 15.044 15.044 2.426M7.383 20 20 7.383M0 12.617 12.617 0m-7.98 17.941L17.256 5.324m-2.211 12.25L2.426 4.956M20 12.617 7.383 0m5.234 20L0 7.383m17.941 7.98L5.324 2.745"
            stroke="currentColor"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </mask>
        <g mask="url(#FillCrossHatchIcon)">
          <path
            d="M14.121 2H5.88A3.879 3.879 0 0 0 2 5.879v8.242A3.879 3.879 0 0 0 5.879 18h8.242A3.879 3.879 0 0 0 18 14.121V5.88A3.879 3.879 0 0 0 14.121 2Z"
            fill="currentColor"
          />
        </g>
      </g>
    </StyleIcon>
  ),
  FillSolidIcon: () => (
    <StyleIcon size={20}>
      <g>
        <path
          fill="currentColor"
          d="M4.91 2.625h10.18a2.284 2.284 0 0 1 2.285 2.284v10.182a2.284 2.284 0 0 1-2.284 2.284H4.909a2.284 2.284 0 0 1-2.284-2.284V4.909a2.284 2.284 0 0 1 2.284-2.284Z"
          stroke="currentColor"
          stroke-width="1.25"
        />
      </g>
    </StyleIcon>
  ),
  FillZigZagIcon: () => (
    <StyleIcon size={20}>
      <g stroke-width={1.25}>
        <path d="M5.879 2.625h8.242a3.27 3.27 0 0 1 3.254 3.254v8.242a3.27 3.27 0 0 1-3.254 3.254H5.88a3.27 3.27 0 0 1-3.254-3.254V5.88A3.27 3.27 0 0 1 5.88 2.626l-.001-.001ZM4.518 16.118l7.608-12.83m.198 13.934 5.051-9.897M2.778 9.675l9.348-6.387m-7.608 12.83 12.857-8.793" />
      </g>
    </StyleIcon>
  ),
  strokeVariabilityVariableIcon: () => (
    <StyleIcon size={24}>
      <g>
        <path
          d="M4 12 C 5 8, 6 8, 8 12"
          fill="none"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M8 12 C 9 16, 10 16, 12 12"
          fill="none"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M12 12 C 14 8, 15 8, 16 12"
          fill="none"
          stroke-width="2.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M16 12 C 17 16, 18 16, 19 12"
          fill="none"
          stroke-width="3.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </StyleIcon>
  ),
  strokeVariabilityConstantIcon: () => (
    <StyleIcon size={24}>
      <g>
        <path
          d="M4 12 C 5 8, 6 8, 8 12"
          fill="none"
          stroke-width="1"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M8 12 C 9 16, 10 16, 12 12"
          fill="none"
          stroke-width="1"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M12 12 C 14 8, 15 8, 16 12"
          fill="none"
          stroke-width="1"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M16 12 C 17 16, 18 16, 19 12"
          fill="none"
          stroke-width="1"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </StyleIcon>
  ),
} as const;
