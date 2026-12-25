import { useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { isCustomFontFamily } from "@excalidraw/common";

import type { FontFamily } from "@excalidraw/common";

import { mountSolidView } from "../mountSolidView";

import { FontPickerRowsView } from "./FontPickerRows.solid";
import { useFontPickerDnD } from "./fontTopPicksDnD";
import { getProvidedFontPreviewText } from "./fontProviderInfo";
import { reactFontGlyphs } from "./reactFontGlyphs";

import type { FontDescriptor } from "./useFontCatalog";

const SolidFontPickerRows = mountSolidView(FontPickerRowsView);

export function FontPickerRows(props: {
  fonts: readonly FontDescriptor[];
  hovered: FontFamily | undefined;
  selected: FontFamily | null;
  onSelect: (family: FontFamily) => void;
  onHover: (family: FontFamily) => void;
  registerRow: (family: FontFamily, node: HTMLButtonElement) => () => void;
}) {
  const dnd = useFontPickerDnD();
  const [slots, setSlots] = useState(new Map<FontFamily, HTMLElement>());
  const rows = useMemo(
    () =>
      props.fonts.map((font) => ({
        font,
        glyph: reactFontGlyphs.get(font.icon),
        sample: isCustomFontFamily(font.value)
          ? (getProvidedFontPreviewText(font.value) ?? undefined)
          : undefined,
      })),
    [props.fonts],
  );
  return (
    <>
      <SolidFontPickerRows
        rows={rows}
        hovered={props.hovered}
        selected={props.selected}
        onSelect={props.onSelect}
        onHover={props.onHover}
        registerRow={props.registerRow}
        registerProviderIcon={(family, node) => {
          setSlots((current) => new Map(current).set(family, node));
          return () =>
            setSlots((current) => {
              if (current.get(family) !== node) {
                return current;
              }
              const next = new Map(current);
              next.delete(family);
              return next;
            });
        }}
        dnd={dnd}
      />
      {rows.map(({ font, glyph, sample }) => {
        // Providers may supply React icons that use context or hooks.
        const target = !glyph && !sample && slots.get(font.value);
        return target
          ? createPortal(font.icon, target, String(font.value))
          : null;
      })}
    </>
  );
}
