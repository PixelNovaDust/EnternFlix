"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

type Options = {
  loadMoreRef: RefObject<HTMLDivElement | null>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => Promise<unknown> | void;
  rootMarginPx?: number;
  enabled?: boolean;
};

const MAX_ATTACH_ATTEMPTS = 60;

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
  const lockRef = useRef(false);
  const hasNextRef = useRef(hasNextPage);
  const busyRef = useRef(isFetchingNextPage);

  useEffect(() => {
    fetchRef.current = fetchNextPage;
    hasNextRef.current = hasNextPage;
    busyRef.current = isFetchingNextPage;
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  useLayoutEffect(() => {
    if (!enabled || !hasNextPage) return;

    let observer: IntersectionObserver | null = null;
    let cancelled = false;
    let rafId: number | null = null;
    let attempts = 0;

    const attach = () => {
      if (cancelled) return;
      const element = loadMoreRef.current;
      if (!element) {
        if (attempts >= MAX_ATTACH_ATTEMPTS) return;
        attempts += 1;
        rafId = requestAnimationFrame(attach);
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
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [enabled, hasNextPage, loadMoreRef, rootMarginPx]);
}