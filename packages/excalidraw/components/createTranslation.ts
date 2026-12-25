import { createSignal, onCleanup } from "solid-js";

import { subscribeToLanguage, t } from "../i18n";

// The translation function keeps its identity when a new catalog loads.
export function createTranslation() {
  const [translate, setTranslate] = createSignal(t, { equals: false });
  onCleanup(subscribeToLanguage(() => setTranslate(() => t)));
  return translate;
}
