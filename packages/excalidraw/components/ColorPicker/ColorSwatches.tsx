import { isColorDark, type ColorPaletteCustom } from "@excalidraw/common";

import type { Theme } from "@excalidraw/element/types";

import { useSolidValue } from "../../hooks/useSolidValue";
import { t } from "../../i18n";
import { mountSolidView } from "../mountSolidView";

import { ColorSwatches } from "./ColorSwatches.solid";
import {
  readActiveColorPickerSection,
  setActiveColorPickerSection as setActiveSection,
  colorPickerHotkeyBindings,
  getColorNameAndShadeFromColor,
} from "./colorPickerUtils";
import { useColorPickerDnD } from "./colorTopPicksDnD";

import type { TranslationKeys } from "../../i18n";
import type { ColorSwatch } from "./ColorSwatches.solid";

const SolidColorSwatches = mountSolidView(ColorSwatches);

type SwatchesProps = {
  theme: Theme;
  color: string | null;
  onChange: (color: string) => void;
};

function SwatchList({
  section,
  swatches,
  theme,
  onChange,
}: Omit<SwatchesProps, "color"> & {
  section: "baseColors" | "shades" | "custom";
  swatches: readonly (ColorSwatch | null)[];
}) {
  const activeSection = useSolidValue(readActiveColorPickerSection);
  const dnd = useColorPickerDnD();
  return (
    <SolidColorSwatches
      theme={theme}
      swatches={swatches}
      shades={section === "shades"}
      focusSelected={section === "custom" || activeSection === section}
      onPointerDown={dnd?.startSourceDrag}
      onChange={(color) => {
        onChange(color);
        setActiveSection(section);
      }}
    />
  );
}

export function PickerColorList({
  palette,
  color,
  activeShade,
  showHotKey = true,
  excludedColors,
  ...props
}: SwatchesProps & {
  palette: ColorPaletteCustom;
  activeShade: number;
  showHotKey?: boolean;
  excludedColors?: readonly string[];
}) {
  const selected = getColorNameAndShadeFromColor({ color, palette });
  const swatches = Object.entries(palette).map(([key, value], index) => {
    const color =
      (Array.isArray(value) ? value[activeShade] : value) || "transparent";
    if (excludedColors?.includes(color)) {
      // Keep unused grid positions so hotkeys for the other colors don't move.
      return null;
    }

    const keybinding = colorPickerHotkeyBindings[index];
    const label = t(
      `colors.${key.replace(/\d+/, "")}` as TranslationKeys,
      null,
      "",
    );
    return {
      color,
      label: `${label} — ${keybinding}`,
      title: `${label}${color.startsWith("#") ? ` ${color}` : ""} — ${keybinding}`,
      keyLabel: showHotKey ? keybinding : undefined,
      testId: `color-${key}`,
      active: selected?.colorName === key,
      transparent: color === "transparent",
      outline: !isColorDark(color, 255),
    };
  });
  return <SwatchList {...props} section="baseColors" swatches={swatches} />;
}

export function ShadeList({
  palette,
  color,
  showHotKey,
  ...props
}: SwatchesProps & { palette: ColorPaletteCustom; showHotKey?: boolean }) {
  const selected = getColorNameAndShadeFromColor({
    color: color || "transparent",
    palette,
  });
  const shades = selected ? palette[selected.colorName] : null;
  if (!selected || !Array.isArray(shades)) {
    return (
      <div className="color-picker-content--default no-shades" tabIndex={-1}>
        <button
          type="button"
          tabIndex={-1}
          className="color-picker__button color-picker__button--large color-picker__button--no-focus-visible"
        />
        <div className="no-shades-label" tabIndex={-1}>
          {t("colorPicker.noShades")}
        </div>
      </div>
    );
  }
  const swatches = shades.map((color, index) => ({
    color,
    title: `${selected.colorName} - ${index + 1}`,
    label: "Shade",
    keyLabel: showHotKey ? index + 1 : undefined,
    active: index === selected.shade,
  }));
  return <SwatchList {...props} section="shades" swatches={swatches} />;
}

export function CustomColorList({
  colors,
  color,
  label,
  ...props
}: SwatchesProps & { colors: readonly string[]; label: string }) {
  const swatches = colors.map((swatch, index) => ({
    color: swatch,
    title: swatch,
    label,
    keyLabel: index + 1,
    active: color === swatch,
    transparent: swatch === "transparent" || !swatch,
    outline: true,
  }));
  return <SwatchList {...props} section="custom" swatches={swatches} />;
}
