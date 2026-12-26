import { useSolidValue } from "@excalidraw/excalidraw/hooks/useSolidValue";
import { useEffect } from "react";
import { createSignal } from "solid-js";

import { getPreferredLanguage, languageDetector } from "./language-detector";

const [appLangCode, setAppLangCode] = createSignal(getPreferredLanguage());

export { setAppLangCode };

export const useAppLangCode = () => {
  const langCode = useSolidValue(appLangCode);

  useEffect(() => {
    languageDetector.cacheUserLanguage(langCode);
  }, [langCode]);

  return [langCode, setAppLangCode] as const;
};
