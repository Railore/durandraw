/** @jsxImportSource solid-js */

import { createEffect, createMemo, onCleanup } from "solid-js";

import "./SVGLayer.scss";

import type { Trail } from "../animatedTrail";

type Props = {
  trails: readonly Pick<Trail, "start" | "stop">[];
};

export function SVGLayerView(props: Props) {
  let svg!: SVGSVGElement;
  const trails = createMemo(() => props.trails, undefined, {
    equals: (previous, next) =>
      previous.length === next.length &&
      previous.every((trail, index) => trail === next[index]),
  });

  createEffect(() => {
    const activeTrails = trails();
    for (const trail of activeTrails) {
      trail.start(svg);
    }
    onCleanup(() => {
      for (const trail of activeTrails) {
        trail.stop();
      }
    });
  });

  return (
    <div class="SVGLayer">
      <svg ref={svg} />
    </div>
  );
}
