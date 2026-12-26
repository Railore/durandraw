/** @jsxImportSource solid-js */

import { SwitchView } from "./Switch.solid";

import type { SwitchProps } from "./Switch.solid";

export function ExportSettingView(
  props: SwitchProps & { label: string; hint?: string },
) {
  return (
    <div class="ImageExportModal__switch">
      <label for={props.name}>
        {props.label}
        {props.hint && <small>{props.hint}</small>}
      </label>
      <SwitchView {...props} />
    </div>
  );
}
