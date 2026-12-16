import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { SbpContentType } from "@/constants/contentTypes";
import { scheduleTitleCardHoverPrefetch } from "@/lib/query/prefetchTitleDetail";

/** Debounced hover prefetch (title API + manifest, capped concurrency). */
export function usePrefetchTitleDetail() {
  const queryClient = useQueryClient();

  return useCallback(
    (titleId: string, contentType?: SbpContentType | string | null) => {
      scheduleTitleCardHoverPrefetch(queryClient, titleId, contentType);
    },
    [queryClient],
  );
}