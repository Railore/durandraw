import { useLayoutEffect } from "react";
import { createSignal } from "solid-js";

import { useTunnels } from "../../context/tunnels";
import { useSolidValue } from "../../hooks/useSolidValue";

import type React from "react";

export const withInternalFallback = <P,>(
  componentName: string,
  Component: React.FC<P>,
) => {
  const key = {};
  const WrapperComponent: React.FC<P & { __fallback?: boolean }> = (props) => {
    const { hostCounts } = useTunnels();
    let hostCount = hostCounts.get(key);
    if (!hostCount) {
      hostCount = createSignal(0);
      hostCounts.set(key, hostCount);
    }

    const [readCount, setCount] = hostCount;
    const hasHost = useSolidValue(readCount) > 0;
    const { __fallback } = props;

    useLayoutEffect(() => {
      if (!__fallback) {
        setCount((count) => count + 1);
        return () => {
          setCount((count) => count - 1);
        };
      }
    }, [__fallback, setCount]);

    return __fallback && hasHost ? null : <Component {...props} />;
  };

  WrapperComponent.displayName = componentName;

  return WrapperComponent;
};
