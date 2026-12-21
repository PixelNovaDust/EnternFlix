import {
  useQuery,
  useInfiniteQuery,
  keepPreviousData,
} from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { Movie, PersonsSearchPage, ContentBanner } from "@/types/movie";
import type { PaginatedResponse, PaginationMeta } from "@/types/api";
import type { ApiResponse } from "@/types/api";
import { STALE_TIMES } from "@/constants/common";
import type { SbpContentType } from "@/constants/contentTypes";
import { queryKeys } from "@/lib/query/queryKeys";
import { toPaginated } from "@/lib/query/queryHelpers";
import {
  extractContentItems,
  normalizeBanner,
  type PublicBanner,
  type PublicContentList,
} from "@/services/content/contentAdapter";
import { fetchPersonsListPage } from "@/services/content/personsListPage";
import type {
  PersonListSort,
  PersonSortDirection,
} from "@/constants/personSearchSort";

interface DiscoverPageData {
  items: Movie[];
  page: number;
  hasNext: boolean;
  count: number;
}

type PublicContentListResponse = ApiResponse<PublicContentList>;

function readPaginationMeta(
  meta: ApiResponse<unknown>["meta"],
  requestedPage: number,
  itemCount: number,
): Pick<DiscoverPageData, "page" | "hasNext" | "count"> {
  const pagination = meta?.pagination as Partial<PaginationMeta> | undefined;
  return {
    page: Number(pagination?.page) || requestedPage,
    hasNext: Boolean(pagination?.hasNext),
    count:
      Number(pagination?.totalElements) ||
      (requestedPage === 1 ? itemCount : 0),
  };
}

/** @deprecated Prefer `useGlobalSearch` — wired to `GET search` (OpenSearch). */
export { useGlobalSearch as useSearch, isGlobalSearchQueryEnabled } from "@/hooks/api/useGlobalSearch";

export const usePersonsSearch = (
  query: string,
  sort: PersonListSort = "alphabetical",
  direction: PersonSortDirection = "asc",
  enabled: boolean = true,
) =>
  useInfiniteQuery<PersonsSearchPage, Error>({
    queryKey: queryKeys.personsSearch(query, sort, direction),
    queryFn: ({ pageParam = 1, signal }) =>
      fetchPersonsListPage(query, sort, direction, Number(pageParam), signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNext ? lastPage.requestedPage + 1 : undefined,
    placeholderData: keepPreviousData,
    staleTime: STALE_TIMES.CONTENT,
    retry: false,
    enabled,
  });

export const useBanner = (
  contentType?: SbpContentType,
  options?: { retry?: boolean | number },
) =>
  useQuery<ContentBanner, Error>({
    queryKey: queryKeys.banner(contentType?.toLowerCase() ?? "all"),
    staleTime: STALE_TIMES.CONTENT,
    placeholderData: keepPreviousData,
    ...(options?.retry !== undefined && { retry: options.retry }),
    queryFn: async ({ signal }) => {
      const { data } = await customAxios.get<ApiResponse<PublicBanner>>(
        requests.fetchBanner(contentType),
        { signal },
      );
      const banner = normalizeBanner(data.data);
      if (!banner?.backdropUrl) {
        throw new Error("Banner content unavailable");
      }
      return banner;
    },
  });

export const useDiscover = (
  type: string = "latest",
  content: string = "all",
  options?: { enabled?: boolean },
) =>
  useQuery<PaginatedResponse<Movie>, Error>({
    queryKey: queryKeys.discover(type, content),
    staleTime: STALE_TIMES.CONTENT,
    placeholderData: keepPreviousData,
    enabled: options?.enabled ?? true,
    queryFn: async ({ signal }) => {
      const { data } = await customAxios.get<PublicContentListResponse>(
        requests.fetchDiscover(type, content),
        { signal },
      );
      return toPaginated(extractContentItems(data.data));
    },
  });

export const useInfiniteDiscover = (
  type: string = "latest",
  content: string = "all",
  enabled: boolean = true,
  sort?: "alpha_asc" | "alpha_desc",
) => {
  return useInfiniteQuery({
    queryKey: queryKeys.discoverInfinite(
      String(type || "latest"),
      String(content || "all"),
      String(sort || ""),
    ),
    queryFn: async ({
      pageParam = 1,
      signal,
    }: {
      pageParam?: number;
      signal: AbortSignal;
    }) => {
      const requestedPage = Number(pageParam) || 1;
      const url = requests.fetchDiscover(
        String(type || "latest"),
        String(content || "all"),
        { page: requestedPage, size: 20, ...(sort && { sort }) },
      );

      const { data } = await customAxios.get<PublicContentListResponse>(url, {
        signal,
      });
      const items = extractContentItems(data?.data ?? null);
      const pagination = readPaginationMeta(
        data?.meta,
        requestedPage,
        items.length,
      );

      return {
        items,
        page: pagination.page,
        hasNext: pagination.hasNext,
        count: pagination.count,
      } satisfies DiscoverPageData;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: DiscoverPageData) =>
      lastPage.hasNext ? lastPage.page + 1 : undefined,
    enabled,
  });
};
