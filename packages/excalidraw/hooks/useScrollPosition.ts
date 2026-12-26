import throttle from "lodash.throttle";
import { useEffect } from "react";

import { createSignal } from "solid-js";

import { useSolidValue } from "./useSolidValue";

const [readScrollPosition, setScrollPosition] = createSignal(0);

export const useScrollPosition = <T extends HTMLElement>(
  elementRef: React.RefObject<T | null>,
) => {
  const scrollPosition = useSolidValue(readScrollPosition);

  useEffect(() => {
    const { current: element } = elementRef;
    if (!element) {
      return;
    }

    const handleScroll = throttle(() => {
      const { scrollTop } = element;
      setScrollPosition(scrollTop);
    }, 200);

    element.addEventListener("scroll", handleScroll);

    return () => {
      handleScroll.cancel();
      element.removeEventListener("scroll", handleScroll);
    };
  }, [elementRef]);

  return scrollPosition;
};
