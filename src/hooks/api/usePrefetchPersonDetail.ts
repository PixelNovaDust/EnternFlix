import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  prefetchPersonDetail,
  seedPersonQueryCache,
} from "@/lib/query/prefetchPersonDetail";
import { queryKeys } from "@/lib/query/queryKeys";
import type { PersonListItem } from "@/types/movie";

const HOVER_WARM_MS = 180;

/** Warm person API + cast dialog chunk (debounced hover, like title cards). */
export function usePrefetchPersonDetail() {
  const queryClient = useQueryClient();
  const warmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingIdRef = useRef<string | null>(null);

  const cancelWarm = useCallback(() => {
    if (warmTimerRef.current) {
      clearTimeout(warmTimerRef.current);
      warmTimerRef.current = null;
    }
    pendingIdRef.current = null;
  }, []);

  useEffect(() => () => cancelWarm(), [cancelWarm]);

  const warmPerson = useCallback(
    (personId: string, seed?: PersonListItem) => {
      if (!personId) return;

      pendingIdRef.current = personId;
      if (warmTimerRef.current) {
        clearTimeout(warmTimerRef.current);
      }

      warmTimerRef.current = setTimeout(() => {
        warmTimerRef.current = null;
        if (pendingIdRef.current !== personId) return;

        const key = queryKeys.person(personId);
        const existing = queryClient.getQueryData<{ seededFromList?: boolean }>(
          key,
        );
        if (existing && !existing.seededFromList) return;

        if (seed) {
          seedPersonQueryCache(queryClient, personId, seed);
          return;
        }
        prefetchPersonDetail(queryClient, personId);
      }, HOVER_WARM_MS);
    },
    [queryClient],
  );

  return { warmPerson, cancelWarm };
}