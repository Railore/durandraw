/** @jsxImportSource solid-js */

export type ProgressRingGraphicProps = {
  percent: number;
  compact?: boolean;
  quickSuccess?: boolean;
};

/**
 * SVG-only progress graphic shared by the toolbar ring and PNG export button.
 * Keep its classes and attributes in sync with ProgressRing.scss and its tests.
 */
export function ProgressRingGraphicView(props: ProgressRingGraphicProps) {
  const radius = () => (props.compact ? 10.4 : 9);

  return (
    <svg
      class="ProgressRing__indicator"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {!props.quickSuccess && (
        <>
          <g class="ProgressRing__ring">
            <circle cx="12" cy="12" r={radius()} opacity=".25" />
            <circle
              class="ProgressRing__arc"
              cx="12"
              cy="12"
              r={radius()}
              transform="rotate(-90 12 12)"
              pathLength="100"
              stroke-dasharray="100"
              stroke-dashoffset={100 - props.percent}
            />
          </g>
          <rect
            class="ProgressRing__stop"
            x="8"
            y="8"
            width="8"
            height="8"
            rx="1.5"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}
      <path
        class="ProgressRing__check"
        d="m5 12 4.5 4.5L19 7"
        pathLength="1"
        stroke-dasharray="1"
      />
    </svg>
  );
}
