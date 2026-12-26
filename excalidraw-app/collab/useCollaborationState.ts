import { useSolidValue } from "@excalidraw/excalidraw/hooks/useSolidValue";
import { useCallback } from "react";

import { collaborationState } from "./collaborationState";

export function useCollaborationState<
  Key extends keyof ReturnType<typeof collaborationState>,
>(key: Key) {
  const read = useCallback(() => collaborationState()[key], [key]);
  return useSolidValue(read);
}
