import { useCallback, useSyncExternalStore } from "react";

import { subscribeToSolidValue } from "../solidSubscription";

export function useSolidValue<T>(read: () => T) {
  const subscribe = useCallback(
    (notify: () => void) => subscribeToSolidValue(read, notify),
    [read],
  );
  return useSyncExternalStore(subscribe, read);
}
