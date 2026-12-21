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

function normalizeSearchFilters(
  filters: GlobalSearchFilterParams,
): GlobalSearchFilterParams {
  const out: GlobalSearchFilterParams = {};
  if (filters.q?.trim()) out.q = filters.q.trim();
  if (filters.category?.trim()) out.category = filters.category.trim();
  if (filters.specialty?.trim()) out.specialty = filters.specialty.trim();
  if (filters.genre?.trim()) out.genre = filters.genre.trim();
  if (filters.taxonomy?.trim()) out.taxonomy = filters.taxonomy.trim();
  if (filters.studio?.trim()) out.studio = filters.studio.trim();
  if (filters.person?.trim()) out.person = filters.person.trim();
  if (filters.contentType) out.contentType = filters.contentType;
  if (filters.sort) out.sort = filters.sort;
  if (filters.direction) out.direction = filters.direction;
  return out;
}

export function useInfiniteGlobalSearch(
  filters: GlobalSearchFilterParams,
  enabled: boolean,
) {
  const normalizedFilters = normalizeSearchFilters(filters);
  const active = enabled && hasFilterInput(normalizedFilters);
  const performersExplore = showsPerformersInExploreFilters(normalizedFilters);

  return useInfiniteQuery<GlobalSearchResult, Error>({
    queryKey: queryKeys.globalSearchFilters(normalizedFilters),
    queryFn: ({ pageParam, signal }) =>
      fetchGlobalSearch({
        ...normalizedFilters,
        page: Number(pageParam),
        size: EXPLORE_PAGE_SIZE,
        signal,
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