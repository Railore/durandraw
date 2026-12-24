import { createRoot } from "solid-js";
import { vi } from "vitest";

import { createAppTheme } from "../appTheme";
import { STORAGE_KEYS } from "../app_constants";

const storageKey = STORAGE_KEYS.LOCAL_STORAGE_THEME;

const createOwner = (storedTheme: string | null, dark = false) => {
  const mediaQuery = Object.assign(new EventTarget(), { matches: dark });
  const storage = {
    getItem: vi.fn(() => storedTheme),
    setItem: vi.fn(),
  };
  const owner = Object.assign(new EventTarget(), {
    localStorage: storage,
    matchMedia: vi.fn(() => mediaQuery),
  });

  const changeSystemTheme = (matches: boolean) => {
    mediaQuery.matches = matches;
    mediaQuery.dispatchEvent(Object.assign(new Event("change"), { matches }));
  };

  const receiveTheme = (newValue: string | null, key: string = storageKey) => {
    owner.dispatchEvent(new StorageEvent("storage", { key, newValue }));
  };

  return { owner, storage, mediaQuery, changeSystemTheme, receiveTheme };
};

describe("createAppTheme", () => {
  let dispose: (() => void) | undefined;

  const mountTheme = (owner: EventTarget) =>
    createRoot((cleanup) => {
      dispose = cleanup;
      return createAppTheme(owner as Window);
    });

  afterEach(() => {
    dispose?.();
    dispose = undefined;
  });

  it("reads and persists the theme through the owner window", () => {
    const { owner, storage } = createOwner("dark");
    const theme = mountTheme(owner);

    expect(storage.getItem).toHaveBeenCalledWith(storageKey);
    expect(theme()).toMatchObject({ appTheme: "dark", editorTheme: "dark" });

    theme().setAppTheme((current) => (current === "dark" ? "light" : "dark"));

    expect(theme()).toMatchObject({ appTheme: "light", editorTheme: "light" });
    expect(storage.setItem).toHaveBeenLastCalledWith(storageKey, "light");
  });

  it("follows the owner media query only in system mode", () => {
    const { owner, mediaQuery, changeSystemTheme } = createOwner(
      "system",
      true,
    );
    const removeListener = vi.spyOn(mediaQuery, "removeEventListener");
    const theme = mountTheme(owner);

    expect(owner.matchMedia).toHaveBeenCalledWith(
      "(prefers-color-scheme: dark)",
    );
    expect(theme()).toMatchObject({ appTheme: "system", editorTheme: "dark" });
    changeSystemTheme(false);
    expect(theme()).toMatchObject({ appTheme: "system", editorTheme: "light" });

    theme().setAppTheme("light");
    expect(removeListener).toHaveBeenCalledWith("change", expect.any(Function));
    changeSystemTheme(true);
    expect(theme().editorTheme).toBe("light");

    theme().setAppTheme("system");
    expect(theme().editorTheme).toBe("dark");
  });

  it("syncs valid cross-tab changes and removes listeners on disposal", () => {
    const { owner, storage, mediaQuery, receiveTheme } = createOwner(
      "light",
      true,
    );
    const removeStorageListener = vi.spyOn(owner, "removeEventListener");
    const removeMediaListener = vi.spyOn(mediaQuery, "removeEventListener");
    const theme = mountTheme(owner);

    receiveTheme("dark", "another-key");
    receiveTheme("invalid");
    receiveTheme(null);
    expect(theme().appTheme).toBe("light");

    receiveTheme("system");
    expect(theme()).toMatchObject({ appTheme: "system", editorTheme: "dark" });
    expect(storage.setItem).not.toHaveBeenCalled();

    dispose?.();
    dispose = undefined;
    expect(removeStorageListener).toHaveBeenCalledWith(
      "storage",
      expect.any(Function),
    );
    expect(removeMediaListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );
  });

  it("keeps an in-memory preference when accessing storage throws", () => {
    const { owner } = createOwner(null, true);
    Object.defineProperty(owner, "localStorage", {
      get() {
        throw new DOMException("Storage denied", "SecurityError");
      },
    });
    const theme = mountTheme(owner);

    expect(theme()).toMatchObject({ appTheme: "light", editorTheme: "light" });
    theme().setAppTheme("system");
    expect(theme()).toMatchObject({ appTheme: "system", editorTheme: "dark" });
  });
});
