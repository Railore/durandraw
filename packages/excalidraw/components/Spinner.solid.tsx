/** @jsxImportSource solid-js */

import "./Spinner.scss";

type Props = {
  size?: string | number;
  circleWidth?: number;
  synchronized?: boolean;
  className?: string;
};

export function SpinnerView(props: Props) {
  // Keep the animation phase when an in-progress action remounts.
  const mountDelay = -(Date.now() % 1600);
  const size = () =>
    typeof props.size === "number" ? `${props.size}px` : (props.size ?? "1em");
  const circleWidth = () => props.circleWidth ?? 8;

  return (
    <div class={`Spinner ${props.className ?? ""}`}>
      <svg
        viewBox="0 0 100 100"
        style={{
          width: size(),
          height: size(),
          "--spinner-delay": props.synchronized ? `${mountDelay}ms` : "0ms",
        }}
      >
        <circle
          cx="50"
          cy="50"
          r={50 - circleWidth() / 2}
          stroke-width={circleWidth()}
          fill="none"
          stroke-miterlimit="10"
        />
      </svg>
    </div>
  );
}
