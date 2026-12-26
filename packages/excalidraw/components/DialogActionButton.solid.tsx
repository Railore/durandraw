/** @jsxImportSource solid-js */

import clsx from "clsx";

import { SpinnerView } from "./Spinner.solid";

import "./DialogActionButton.scss";

export interface DialogActionButtonSolidProps {
  label: string;
  actionType?: "primary" | "danger";
  isLoading?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  "data-testid"?: string;
  marginRight?: number;
}

export function DialogActionButtonSolid(props: DialogActionButtonSolidProps) {
  return (
    <button
      class={clsx(
        "Dialog__action-button",
        props.actionType && `Dialog__action-button--${props.actionType}`,
      )}
      type={props.type ?? "button"}
      aria-label={props.label}
      on:click={() => props.onClick?.()}
      data-testid={props["data-testid"]}
      style={{
        "margin-right":
          props.marginRight == null ? undefined : `${props.marginRight}px`,
      }}
    >
      <div style={{ visibility: props.isLoading ? "hidden" : undefined }}>
        {props.label}
      </div>
      {props.isLoading && (
        <div style={{ position: "absolute", inset: 0 }}>
          <SpinnerView />
        </div>
      )}
    </button>
  );
}
