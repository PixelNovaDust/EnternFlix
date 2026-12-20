import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/queryKeys";
import { STALE_TIMES } from "@/constants/common";
import {
  fetchGlobalSearch,
  type GlobalSearchResult,
} from "@/services/content/globalSearch";

const MIN_QUERY_LENGTH = 1;

export function isGlobalSearchQueryEnabled(query: string): boolean {
  return query.trim().length >= MIN_QUERY_LENGTH;
}

export function useGlobalSearch(
  query: string,
  options?: { enabled?: boolean; page?: number; size?: number },
) {
  const trimmed = query.trim();
  const enabled =
    (options?.enabled ?? true) && isGlobalSearchQueryEnabled(trimmed);

  return useQuery<GlobalSearchResult, Error>({
    queryKey: queryKeys.globalSearch(trimmed, options?.page ?? 1, options?.size ?? 20),
    queryFn: () =>
      fetchGlobalSearch({
        q: trimmed,
        page: options?.page ?? 1,
        size: options?.size ?? 20,
      }),
    enabled,
    staleTime: STALE_TIMES.CONTENT,
    placeholderData: keepPreviousData,
    retry: false,
  });
}