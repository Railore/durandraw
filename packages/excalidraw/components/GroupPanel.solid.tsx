/** @jsxImportSource solid-js */

import { THEME } from "@excalidraw/common";
import { getNonDeletedElements } from "@excalidraw/element";

import { isSomeElementSelected } from "../scene";
import { getShortcutKey } from "../shortcut";

import { createTranslation } from "./createTranslation";
import { groupHandles, groupPaths } from "./groupIconData";
import { SolidToolButton } from "./SolidToolButton.solid";

import type { SolidActionPanelProps } from "../actions/types";

import type { AppClassProperties, UIAppState } from "../types";

export function groupPanel(
  name: keyof typeof groupHandles,
  enabled: (state: UIAppState, app: AppClassProperties) => boolean,
) {
  const shortcut = getShortcutKey(
    name === "group" ? "CtrlOrCmd+G" : "CtrlOrCmd+Shift+G",
  );
  return (props: SolidActionPanelProps) => {
    const translate = createTranslation();
    const label = () => translate()(`labels.${name}`);
    return (
      <SolidToolButton
        hidden={!enabled(props.appState, props.app)}
        visible={isSomeElementSelected(
          getNonDeletedElements(props.elements),
          props.appState,
        )}
        label={label()}
        title={`${label()} — ${shortcut}`}
        onClick={() => props.updateData(null)}
      >
        <div class="ToolIcon__icon" aria-hidden="true">
          <svg class="rtl-mirror" viewBox="0 0 182 182" aria-hidden="true">
            {groupPaths.map((d, index) =>
              index % 2 === 0 ? (
                <path d={d} fill="var(--icon-fill-color)" />
              ) : (
                <path d={d} stroke="var(--icon-fill-color)" stroke-width="2" />
              ),
            )}
            <g
              fill={props.appState.theme === THEME.LIGHT ? "#fff" : "#1e1e1e"}
              stroke="var(--icon-fill-color)"
              stroke-width="6"
            >
              {groupHandles[name].map(([x, y]) => (
                <rect x={x} y={y} width="30" height="30" />
              ))}
            </g>
          </svg>
        </div>
      </SolidToolButton>
    );
  };
}
