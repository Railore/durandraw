import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createComponent, createSignal, mergeProps } from "solid-js";
import { render } from "solid-js/web";

import type { Component } from "solid-js";

export function mountSolidView<Props extends object>(
  View: Component<Props>,
  Host: "div" | "span" = "div",
  phase: "layout" | "passive" = "layout",
) {
  const useCommitEffect = phase === "layout" ? useLayoutEffect : useEffect;

  return function SolidView(props: Props) {
    const host = useRef<HTMLElement>(null);
    const [[read, publish]] = useState(() => createSignal(props));

    // Abandoned React renders must not change the live Solid view.
    useCommitEffect(() => {
      publish(() => props);
    }, [props, publish]);
    useCommitEffect(
      () =>
        render(
          () => createComponent(View, mergeProps(read) as Props),
          host.current!,
        ),
      [read],
    );

    return (
      <Host
        ref={(node) => {
          host.current = node;
        }}
        style={{ display: "contents" }}
      />
    );
  };
}
