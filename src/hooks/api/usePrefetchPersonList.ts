import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  LIST_PERSON_FULL_PREFETCH_CAP,
  prefetchPersonListDetails,
} from "@/lib/query/prefetchPersonDetail";
import type { PersonListItem } from "@/types/movie";

/**
 * Seed first-screen rows and fetch a capped batch of full profiles per sort key.
 * Additional scroll pages rely on {@link usePrefetchPersonDetail} on hover.
 */
export function usePrefetchPersonList(
  people: PersonListItem[],
  listKey: string,
) {
  const queryClient = useQueryClient();
  const prefetchedListKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (people.length === 0) return;
    if (prefetchedListKeyRef.current === listKey) return;

    prefetchedListKeyRef.current = listKey;
    prefetchPersonListDetails(
      queryClient,
      people.slice(0, LIST_PERSON_FULL_PREFETCH_CAP),
    );
  }, [people, listKey, queryClient]);
}