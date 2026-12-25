import { useEffect } from "react";

import { useAtom } from "../../editor-jotai";
import { useEditorInterface } from "../App.context";
import { activeEyeDropperAtom } from "../EyeDropper";
import { mountSolidView } from "../mountSolidView";

import { ColorInputView } from "./ColorInput.solid";
import { activeColorPickerSectionAtom } from "./colorPickerUtils";

import type { ColorPickerType } from "./colorPickerUtils";

const SolidColorInput = mountSolidView(ColorInputView);

export function ColorInput({
  color,
  onChange,
  label,
  colorPickerType,
  placeholder,
}: {
  color: string;
  onChange: (color: string) => void;
  label: string;
  colorPickerType: ColorPickerType;
  placeholder?: string;
}) {
  const { formFactor } = useEditorInterface();
  const [activeSection, setActiveSection] = useAtom(
    activeColorPickerSectionAtom,
  );
  const [eyeDropper, setEyeDropper] = useAtom(activeEyeDropperAtom);
  useEffect(() => () => setEyeDropper(null), [setEyeDropper]);

  return (
    <SolidColorInput
      color={color}
      onChange={onChange}
      label={label}
      placeholder={placeholder}
      focusHex={activeSection === "hex"}
      onFocusHex={() => setActiveSection("hex")}
      showEyeDropper={formFactor !== "phone"}
      eyeDropperActive={!!eyeDropper}
      toggleEyeDropper={() =>
        setEyeDropper((active) =>
          active
            ? null
            : { keepOpenOnAlt: false, onSelect: onChange, colorPickerType },
        )
      }
    />
  );
}
