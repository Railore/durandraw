import { createComputed, createMemo, createRoot, on } from "solid-js";

/** Watches a Solid value for a consumer outside its reactive owner. */
export function subscribeToSolidValue(read: () => unknown, notify: () => void) {
  return createRoot((dispose) => {
    createComputed(on(createMemo(read), notify, { defer: true }));
    return dispose;
  });
}
