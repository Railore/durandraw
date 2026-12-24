import { useLayoutEffect, useRef, useState } from "react";
import { createComponent, createSignal, mergeProps } from "solid-js";
import { render } from "solid-js/web";

import { useStylesPanelMode } from "./App.context";

import type { PanelComponentProps } from "../actions/types";
import type { Component } from "solid-js";

type Props = PanelComponentProps & {
  mobile: boolean;
};

// Keep a single Solid owner across React commits. Only publish committed props;
// an abandoned React render must not change the live controls.
export function solidActionPanel(View: Component<Props>) {
  return function SolidActionPanel(props: PanelComponentProps) {
    const host = useRef<HTMLDivElement>(null);
    const mobile = useStylesPanelMode() === "mobile";
    const [[read, publish]] = useState(() =>
      createSignal({ ...props, mobile }),
    );
    useLayoutEffect(() => {
      publish({ ...props, mobile });
    }, [props, mobile, publish]);
    useLayoutEffect(() => {
      return render(
        () => createComponent(View, mergeProps(read)),
        host.current!,
      );
    }, [read]);
    return <div ref={host} style={{ display: "contents" }} />;
  };
}
