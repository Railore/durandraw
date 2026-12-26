import { useEffect } from "react";

import { useSolidValue } from "../../hooks/useSolidValue";
import { useEditorInterface } from "../App.context";
import {
  readActiveEyeDropper,
  setActiveEyeDropper as setEyeDropper,
} from "../EyeDropper";
import { mountSolidView } from "../mountSolidView";

import { ColorInputView } from "./ColorInput.solid";
import {
  readActiveColorPickerSection,
  setActiveColorPickerSection as setActiveSection,
} from "./colorPickerUtils";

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
  const activeSection = useSolidValue(readActiveColorPickerSection);
  const eyeDropper = useSolidValue(readActiveEyeDropper);
  useEffect(
    () => () => {
      setEyeDropper(null);
    },
    [],
  );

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
