/** @jsxImportSource solid-js */

import { createSignal, onCleanup } from "solid-js";

import { getNonDeletedElements } from "@excalidraw/element";

import { subscribeToLanguage, t } from "../i18n";
import { isSomeElementSelected } from "../scene";
import { getShortcutKey } from "../shortcut";

import { SolidToolButton } from "./SolidToolButton.solid";

import type { SolidActionPanelProps } from "../actions/types";

import type { TranslationKeys } from "../i18n";
import type { AppClassProperties, UIAppState } from "../types";
import type { actionIconPaths } from "./actionIconPaths";

export function alignDistributePanel(
  icon: keyof typeof actionIconPaths,
  labelKey: TranslationKeys,
  isEnabled: (appState: UIAppState, app: AppClassProperties) => boolean,
  shortcut?: string,
) {
  return (props: SolidActionPanelProps) => {
    const getLabels = () => {
      const label = t(labelKey);
      return {
        label,
        title: shortcut ? `${label} — ${getShortcutKey(shortcut)}` : label,
      };
    };
    const [labels, setLabels] = createSignal(getLabels());
    onCleanup(subscribeToLanguage(() => setLabels(getLabels())));

    return (
      <SolidToolButton
        icon={icon}
        label={labels().label}
        title={labels().title}
        hidden={!isEnabled(props.appState, props.app)}
        visible={isSomeElementSelected(
          getNonDeletedElements(props.elements),
          props.appState,
        )}
        onClick={() => props.updateData(null)}
      />
    );
  };
}
