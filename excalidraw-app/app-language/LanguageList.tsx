import { useI18n, languages } from "@excalidraw/excalidraw/i18n";
import React from "react";

import { setAppLangCode } from "./language-state";

export const LanguageList = ({ style }: { style?: React.CSSProperties }) => {
  const { t, langCode } = useI18n();

  return (
    <select
      className="dropdown-select dropdown-select__language"
      onChange={({ target }) => setAppLangCode(target.value)}
      value={langCode}
      aria-label={t("buttons.selectLanguage")}
      style={style}
    >
      {languages.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.label}
        </option>
      ))}
    </select>
  );
};
