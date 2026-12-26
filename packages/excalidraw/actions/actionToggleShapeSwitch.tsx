import { CaptureUpdateAction } from "@excalidraw/history";

import {
  getConversionTypeFromElements,
  setConvertElementTypePopup,
} from "../components/ConvertElementTypePopup";

import { register } from "./register";

export const actionToggleShapeSwitch = register({
  name: "toggleShapeSwitch",
  label: "labels.shapeSwitch",
  icon: () => null,
  viewMode: false,
  trackEvent: {
    category: "shape_switch",
    action: "toggle",
  },
  keywords: ["change", "switch", "swap"],
  perform(elements, appState, _, app) {
    setConvertElementTypePopup({
      type: "panel",
    });

    return {
      captureUpdate: CaptureUpdateAction.NEVER,
    };
  },
  checked: (appState) => appState.gridModeEnabled,
  predicate: (elements, appState, _, app) =>
    getConversionTypeFromElements(app.scene.getSelectedElements(appState)) !==
    null,
});
