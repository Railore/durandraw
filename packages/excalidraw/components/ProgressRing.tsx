import React, { useEffect, useRef } from "react";

import { clamp } from "@excalidraw/math";

import { t } from "../i18n";

import { FilledButton } from "./FilledButton";
import { mountSolidView } from "./mountSolidView";
import { ProgressRingGraphicView } from "./ProgressRingGraphic.solid";

import "./ProgressRing.scss";

export type ProgressRingProps = {
  /** Fraction from 0 to 1. At 1, the ring finishes with a checkmark. */
  progress: number;
  /** Center glyph, typically an SVG using currentColor. */
  icon: React.ReactNode;
  /** Accessible name of the operation, e.g. "Uploading drawing". */
  label: string;
  /** Hide the numeric value from screen readers for simulated progress. */
  estimated?: boolean;
  /** Omit to show progress without a stop action. */
  onCancel?: (trigger: HTMLButtonElement) => void;
  cancelLabel?: string;
  successLabel?: string;
};

/**
 * Controlled toolbar indicator. Keep it mounted briefly at 1 for the checkmark.
 *
 * ```tsx
 * <Region area="top-right">
 *   <Region.Item>
 *     <ProgressRing
 *       icon={<UploadIcon />}
 *       label="Uploading drawing"
 *       progress={uploadProgress}
 *       successLabel="Uploaded"
 *       onCancel={cancelUpload}
 *     />
 *   </Region.Item>
 * </Region>
 * ```
 */
export const ProgressRing = ({
  progress,
  icon,
  label,
  estimated,
  onCancel,
  cancelLabel = t("buttons.cancel"),
  successLabel = label,
}: ProgressRingProps) => {
  const done = progress >= 1;
  // A fast operation can finish before the indicator is mounted.
  const started = useRef(!done);
  useEffect(() => {
    if (!done) {
      started.current = true;
    }
  }, [done]);
  const canCancel = !done && !!onCancel;
  const title = done ? successLabel : canCancel ? cancelLabel : label;
  const percent = Math.round(clamp(progress, 0, 1) * 100);
  const state = done
    ? started.current
      ? "success"
      : "quick-success"
    : canCancel
      ? "active"
      : "finishing";

  return (
    <>
      <FilledButton
        className={`ProgressRing ProgressRing--compact ProgressRing--${state}`}
        label={title}
        title={title}
        disabled={!canCancel}
        onClick={
          canCancel
            ? (event) => {
                onCancel(event.currentTarget as HTMLButtonElement);
              }
            : undefined
        }
      >
        <span className="ProgressRing__icon" aria-hidden>
          {icon}
        </span>
        <ProgressRingGraphic
          percent={percent}
          compact
          quickSuccess={state === "quick-success"}
        />
      </FilledButton>
      {!done && (
        <span
          className="visually-hidden"
          role="progressbar"
          aria-label={label}
          aria-valuenow={estimated ? undefined : percent}
        />
      )}
      <span className="visually-hidden" role="status">
        {done && successLabel}
      </span>
    </>
  );
};

// Shared with the filled PNG button in the export dialog.
export const ProgressRingGraphic = mountSolidView(
  ProgressRingGraphicView,
  "span",
);
