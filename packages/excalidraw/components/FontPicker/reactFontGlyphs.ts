import {
  FontFamilyCodeIcon,
  FontFamilyHeadingIcon,
  FontFamilyNormalIcon,
  FreedrawIcon,
} from "../icons";

import type { FontGlyphKind } from "./FontGlyph.solid";
import type { JSX } from "react";

export const reactFontGlyphs = new Map<JSX.Element, FontGlyphKind>([
  [FreedrawIcon, "handDrawn"],
  [FontFamilyNormalIcon, "normal"],
  [FontFamilyCodeIcon, "code"],
  [FontFamilyHeadingIcon, "heading"],
]);
