import {
  createMemo,
  createRenderEffect,
  createSignal,
  onCleanup,
} from "solid-js";

import { THEME } from "@excalidraw/common";

import type { Theme } from "@excalidraw/element/types";

import { STORAGE_KEYS } from "./app_constants";

type AppTheme = Theme | "system";

const isAppTheme = (value: string | null): value is AppTheme =>
  value === THEME.LIGHT || value === THEME.DARK || value === "system";

export function createAppTheme(owner: Window) {
  const key = STORAGE_KEYS.LOCAL_STORAGE_THEME;
  let storedTheme: string | null = null;
  try {
    storedTheme = owner.localStorage.getItem(key);
  } catch {
    // Theme changes still work for this session when storage is unavailable.
  }

  const [appTheme, setPreference] = createSignal<AppTheme>(
    isAppTheme(storedTheme) ? storedTheme : THEME.LIGHT,
  );
  const [systemTheme, setSystemTheme] = createSignal<Theme>(THEME.LIGHT);

  const persistTheme = (theme: AppTheme) => {
    try {
      owner.localStorage.setItem(key, theme);
    } catch {
      // Keep using the in-memory preference.
    }
  };

  if (!isAppTheme(storedTheme)) {
    persistTheme(THEME.LIGHT);
  }

  const setAppTheme = (next: AppTheme | ((current: AppTheme) => AppTheme)) => {
    setPreference((current) => {
      const theme = typeof next === "function" ? next(current) : next;
      if (theme !== current) {
        persistTheme(theme);
      }
      return theme;
    });
  };

  const syncTheme = (event: StorageEvent) => {
    if (event.key === key && isAppTheme(event.newValue)) {
      setPreference(event.newValue);
    }
  };
  owner.addEventListener("storage", syncTheme);
  onCleanup(() => owner.removeEventListener("storage", syncTheme));

  createRenderEffect(() => {
    if (appTheme() !== "system") {
      return;
    }

    const mediaQuery = owner.matchMedia?.("(prefers-color-scheme: dark)");
    setSystemTheme(mediaQuery?.matches ? THEME.DARK : THEME.LIGHT);

    if (mediaQuery) {
      const syncSystemTheme = ({ matches }: MediaQueryListEvent) => {
        setSystemTheme(matches ? THEME.DARK : THEME.LIGHT);
      };
      mediaQuery.addEventListener("change", syncSystemTheme);
      onCleanup(() =>
        mediaQuery.removeEventListener("change", syncSystemTheme),
      );
    }
  });

  return createMemo(() => {
    const preference = appTheme();
    return {
      editorTheme: preference === "system" ? systemTheme() : preference,
      appTheme: preference,
      setAppTheme,
    };
  });
}
