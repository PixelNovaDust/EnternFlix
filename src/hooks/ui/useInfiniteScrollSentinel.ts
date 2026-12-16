"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

type Options = {
  loadMoreRef: RefObject<HTMLDivElement | null>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => Promise<unknown> | void;
  rootMarginPx?: number;
  enabled?: boolean;
};

/** Fetches the next page when the sentinel intersects (one in-flight fetch at a time). */
export function useInfiniteScrollSentinel({
  loadMoreRef,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  rootMarginPx = 320,
  enabled = true,
}: Options): void {
  const fetchRef = useRef(fetchNextPage);
  fetchRef.current = fetchNextPage;

  const lockRef = useRef(false);
  const hasNextRef = useRef(hasNextPage);
  const busyRef = useRef(isFetchingNextPage);
  hasNextRef.current = hasNextPage;
  busyRef.current = isFetchingNextPage;

  useLayoutEffect(() => {
    if (!enabled || !hasNextPage) return;

    let observer: IntersectionObserver | null = null;
    let cancelled = false;

    const attach = () => {
      if (cancelled) return;
      const element = loadMoreRef.current;
      if (!element) {
        requestAnimationFrame(attach);
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry?.isIntersecting) return;
          if (!hasNextRef.current || busyRef.current || lockRef.current) return;

          lockRef.current = true;
          Promise.resolve(fetchRef.current()).finally(() => {
            lockRef.current = false;
          });
        },
        {
          root: null,
          rootMargin: `0px 0px ${rootMarginPx}px 0px`,
          threshold: 0,
        },
      );

      observer.observe(element);
    };

    attach();

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [enabled, hasNextPage, loadMoreRef, rootMarginPx]);
}