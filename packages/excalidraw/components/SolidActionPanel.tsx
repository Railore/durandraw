import { useStylesPanelMode } from "./App.context";
import { mountSolidView } from "./mountSolidView";

import type { PanelComponentProps } from "../actions/types";
import type { Component } from "solid-js";

type Props = PanelComponentProps & {
  mobile: boolean;
};

// Keep a single Solid owner across React commits. Only publish committed props;
// an abandoned React render must not change the live controls.
export function solidActionPanel(View: Component<Props>) {
  const SolidView = mountSolidView(View);
  return function SolidActionPanel(props: PanelComponentProps) {
    const mobile = useStylesPanelMode() === "mobile";
    return <SolidView {...props} mobile={mobile} />;
  };
}
