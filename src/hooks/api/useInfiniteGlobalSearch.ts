import { useInfiniteQuery } from "@tanstack/react-query";
import { STALE_TIMES } from "@/constants/common";
import { queryKeys } from "@/lib/query/queryKeys";
import {
  fetchGlobalSearch,
  type GlobalSearchResult,
} from "@/services/content/globalSearch";
import type { GlobalSearchFilterParams } from "@/types/search";
import { showsPerformersInExploreFilters } from "@/utils/metadataExploreFilters";

const EXPLORE_PAGE_SIZE = 24;

function hasFilterInput(filters: GlobalSearchFilterParams): boolean {
  return Boolean(
    filters.q?.trim() ||
      filters.category ||
      filters.specialty ||
      filters.genre ||
      filters.taxonomy ||
      filters.studio ||
      filters.person ||
      filters.contentType,
  );
}

export function useInfiniteGlobalSearch(
  filters: GlobalSearchFilterParams,
  enabled: boolean,
) {
  const active = enabled && hasFilterInput(filters);
  const performersExplore = showsPerformersInExploreFilters(filters);

  return useInfiniteQuery<GlobalSearchResult, Error>({
    queryKey: queryKeys.globalSearchFilters(filters),
    queryFn: ({ pageParam }) =>
      fetchGlobalSearch({
        ...filters,
        page: Number(pageParam),
        size: EXPLORE_PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => {
      const nextPage = pages.length + 1;
      const scope = last.scope;
      const nextContents =
        scope.contents && last.contentsPagination.hasNext ? nextPage : null;
      const nextPersons =
        performersExplore &&
        scope.persons &&
        last.personsPagination.hasNext
          ? nextPage
          : null;
      return nextContents ?? nextPersons ?? undefined;
    },
    enabled: active,
    staleTime: STALE_TIMES.CONTENT,
  });
}