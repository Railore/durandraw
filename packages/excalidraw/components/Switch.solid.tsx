/** @jsxImportSource solid-js */

import clsx from "clsx";

import "./Switch.scss";

export type SwitchProps = {
  name: string;
  checked: boolean;
  title?: string;
  onChange: (value: boolean) => void;
  disabled?: boolean;
};

export function SwitchView(props: SwitchProps) {
  return (
    <div
      class={clsx("Switch", {
        toggled: props.checked,
        disabled: props.disabled,
      })}
    >
      <input
        name={props.name}
        id={props.name}
        title={props.title}
        type="checkbox"
        checked={props.checked}
        disabled={props.disabled ?? false}
        on:change={(event) => {
          props.onChange(event.currentTarget.checked);
          event.currentTarget.checked = props.checked;
        }}
      />
    </div>
  );
}
