import type { throttleRAF } from "@excalidraw/common";

export const mockThrottleRAF: typeof throttleRAF = (fn) =>
  Object.assign((...args: Parameters<typeof fn>) => fn(...args), {
    flush: () => {},
    cancel: () => {},
  });
