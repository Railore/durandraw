/** @jsxImportSource solid-js */

import { focusNearestParent, KEYS } from "@excalidraw/common";

import { createTranslation } from "./createTranslation";

import "./TextInput.scss";
import "./ProjectName.scss";

import type { SolidActionPanelProps } from "../actions/types";

export const projectNamePanel = (props: SolidActionPanelProps) => {
  const translate = createTranslation();
  const id = `${props.app.id}-filename`;
  // Let the input hold the draft while the editor continues receiving updates.
  const initialName = props.app.getName();
  return (
    <div class="ProjectName">
      <label class="ProjectName-label" for={id}>
        {translate()("labels.fileTitle")}:
      </label>
      <input
        id={id}
        type="text"
        class="TextInput"
        value={initialName}
        onBlur={(event) => {
          const input = event.currentTarget;
          if (!props.data?.ignoreFocus) {
            focusNearestParent(input);
          }
          if (input.value !== props.app.getName()) {
            props.updateData(input.value);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === KEYS.ENTER) {
            event.preventDefault();
            if (!event.isComposing && event.keyCode !== 229) {
              event.currentTarget.blur();
            }
          }
        }}
      />
    </div>
  );
};
