import { SVGLayerView } from "./SVGLayer.solid";
import { mountSolidView } from "./mountSolidView";

export const SVGLayer = mountSolidView(SVGLayerView, "div", "passive");
