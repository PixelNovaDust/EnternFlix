import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/queryKeys";
import { STALE_TIMES } from "@/constants/common";
import {
  fetchGlobalSearch,
  type GlobalSearchResult,
} from "@/services/content/globalSearch";

export const MIN_GLOBAL_SEARCH_QUERY_LENGTH = 3;

export function isGlobalSearchQueryEnabled(query: string): boolean {
  return query.trim().length >= MIN_GLOBAL_SEARCH_QUERY_LENGTH;
}

export function useGlobalSearch(
  query: string,
  options?: {
    enabled?: boolean;
    page?: number;
    size?: number;
    /** Default true (navbar). Search page sets false so loading skeleton can show. */
    keepPreviousData?: boolean;
  },
) {
  const trimmed = query.trim();
  const enabled =
    (options?.enabled ?? true) && isGlobalSearchQueryEnabled(trimmed);
  const usePrevious = options?.keepPreviousData !== false;

  return useQuery<GlobalSearchResult, Error>({
    queryKey: queryKeys.globalSearch(trimmed, options?.page ?? 1, options?.size ?? 20),
    queryFn: ({ signal }) =>
      fetchGlobalSearch({
        q: trimmed,
        page: options?.page ?? 1,
        size: options?.size ?? 20,
        signal,
      }),
    enabled,
    staleTime: STALE_TIMES.CONTENT,
    ...(usePrevious ? { placeholderData: keepPreviousData } : {}),
    retry: false,
  });
}