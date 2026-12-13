import {
  useQuery,
  useInfiniteQuery,
  keepPreviousData,
} from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type {
  Movie,
  SearchResponse,
  SearchResponseData,
  PersonsSearchPage,
  ContentBanner,
} from "@/types/movie";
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
import {
  normalizePersonListItem,
  type PublicPersonListItem,
} from "@/services/content/personAdapter";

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

function emptySearchResponse(page: number): SearchResponseData {
  return {
    content: {
      results: [],
      count: 0,
      page,
      pageSize: 20,
    },
    warnings: [],
  };
}

export const useSearch = (
  query: string,
  scope: "all" | "movie" | "tv" | "people" = "all",
  sort: string = "recent",
  enabled: boolean = true,
) =>
  useInfiniteQuery<SearchResponseData, Error>({
    queryKey: queryKeys.search(query, scope, sort),
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await customAxios.get<SearchResponse>(
        requests.fetchSearch(query, {
          in: scope,
          sort,
          contentPage: Number(pageParam),
          contentPageSize: 20,
        }),
      );
      return data.data ?? emptySearchResponse(Number(pageParam));
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const totalPages = Math.ceil(
        lastPage.content.count / Math.max(lastPage.content.pageSize, 1),
      );
      return lastPage.content.page < totalPages
        ? lastPage.content.page + 1
        : undefined;
    },

    placeholderData: keepPreviousData,
    enabled: enabled && !!query && query.length > 2,
  });

export const usePersonsSearch = (
  query: string,
  sort: "alphabetical" | "recent" | "latest" = "alphabetical",
  direction: "asc" | "desc" = "asc",
  enabled: boolean = true,
) =>
  useInfiniteQuery<PersonsSearchPage, Error>({
    queryKey: queryKeys.personsSearch(query, sort, direction),
    queryFn: async ({ pageParam = 1 }) => {
      const requestedPage = Number(pageParam);
      const endpoint = query
        ? requests.fetchPersonsSearch(query, {
            sort,
            direction,
            page: requestedPage,
            size: 20,
          })
        : requests.fetchPersons({
            page: requestedPage,
            size: 20,
            sort,
            direction,
          });
      const { data } =
        await customAxios.get<ApiResponse<PublicPersonListItem[]>>(endpoint);
      const pagination = data.meta?.pagination;
      const results = (Array.isArray(data.data) ? data.data : []).map(
        normalizePersonListItem,
      );
      const totalElements =
        Number(pagination?.totalElements) ||
        (requestedPage === 1 ? results.length : 0);
      const totalPages =
        Number(pagination?.totalPages) ||
        Math.ceil(totalElements / Math.max(Number(pagination?.size) || 20, 1));

      return {
        results,
        requestedPage,
        pagination: {
          page: Number(pagination?.page) || requestedPage,
          size: Number(pagination?.size) || 20,
          totalElements,
          totalPages,
          hasNext:
            typeof pagination?.hasNext === "boolean"
              ? pagination.hasNext
              : requestedPage < totalPages,
          hasPrevious:
            typeof pagination?.hasPrevious === "boolean"
              ? pagination.hasPrevious
              : requestedPage > 1,
        },
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNext ? lastPage.requestedPage + 1 : undefined,
    placeholderData: keepPreviousData,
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
    queryFn: async () => {
      const { data } = await customAxios.get<ApiResponse<PublicBanner>>(
        requests.fetchBanner(contentType),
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
    queryFn: async () => {
      const { data } = await customAxios.get<PublicContentListResponse>(
        requests.fetchDiscover(type, content),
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
    queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
      const requestedPage = Number(pageParam) || 1;
      const url = requests.fetchDiscover(
        String(type || "latest"),
        String(content || "all"),
        { page: requestedPage, size: 20, ...(sort && { sort }) },
      );

      const { data } = await customAxios.get<PublicContentListResponse>(url);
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
