"use client";

import { useEffect, useMemo, useState } from "react";

export type InViewCanvasOptions = IntersectionObserverInit;

export function useInViewCanvas<T extends HTMLElement>(
  options: InViewCanvasOptions = {},
) {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  const rootMargin = options.rootMargin ?? "120px";
  const threshold = options.threshold ?? 0.06;

  const observerInit = useMemo(
    (): IntersectionObserverInit => ({
      root: options.root ?? null,
      rootMargin,
      threshold,
    }),
    [options.root, rootMargin, threshold],
  );

  useEffect(() => {
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    }, observerInit);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, observerInit]);

  return { ref: setNode, inView };
}
