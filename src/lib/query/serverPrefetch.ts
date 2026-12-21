import { QueryClient } from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import { queryKeys } from "@/lib/query/queryKeys";
import { toPaginated } from "@/lib/query/queryHelpers";
import { STALE_TIMES } from "@/constants/common";
import {
  extractContentItems,
  normalizeBanner,
  type PublicBanner,
  type PublicContentList,
} from "@/services/content/contentAdapter";
import type { ContentBanner, Movie } from "@/types/movie";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import { toHttpResponseError } from "@/lib/api/httpError";
import type { TaxonomiesData, TaxonomiesResponse } from "@/types/taxonomy";

import {
  BROWSE_SCOPE_TO_BANNER,
  type ContentBrowseScope,
  type SbpContentType,
} from "@/constants/contentTypes";
import { fetchPersonsListPage } from "@/services/content/personsListPage";
import type {
  PersonListSort,
  PersonSortDirection,
} from "@/constants/personSearchSort";
import type { PersonsSearchPage } from "@/types/movie";

async function fetchBannerServer(
  contentType?: SbpContentType,
): Promise<ContentBanner> {
  try {
    const { data } = await customAxios.get<ApiResponse<PublicBanner>>(
      requests.fetchBanner(contentType),
    );
    const banner = normalizeBanner(data.data);
    if (!banner?.backdropUrl) throw new Error("Banner content unavailable");
    return banner;
  } catch (error) {
    throw toHttpResponseError(error);
  }
}

async function fetchDiscoverServer(
  type: string,
  content: string,
): Promise<PaginatedResponse<Movie>> {
  try {
    const { data } = await customAxios.get<ApiResponse<PublicContentList>>(
      requests.fetchDiscover(type, content),
    );
    return toPaginated(extractContentItems(data.data));
  } catch (error) {
    throw toHttpResponseError(error);
  }
}

export const SSR_BROWSE_DISCOVER_ROWS = ["recent", "latest"] as const;

function normalizeTaxonomiesServer(
  payload: TaxonomiesData | null,
): TaxonomiesData {
  return {
    specialties: Array.isArray(payload?.specialties) ? payload.specialties : [],
    categories: Array.isArray(payload?.categories) ? payload.categories : [],
    genres: Array.isArray(payload?.genres) ? payload.genres : [],
    tags: Array.isArray(payload?.tags) ? payload.tags : [],
  };
}

/** Hero banner (and optionally discover rows — default on). */
export async function prefetchBrowseBanner(
  queryClient: QueryClient,
  contentType: ContentBrowseScope,
): Promise<void> {
  const bannerContentType =
    contentType === "all" ? undefined : BROWSE_SCOPE_TO_BANNER[contentType];

  await queryClient.prefetchQuery({
    queryKey: queryKeys.banner(bannerContentType?.toLowerCase() ?? "all"),
    staleTime: STALE_TIMES.CONTENT,
    queryFn: () => fetchBannerServer(bannerContentType),
  });
}

export async function prefetchBrowseDiscoverRows(
  queryClient: QueryClient,
  contentType: ContentBrowseScope,
): Promise<void> {
  await Promise.all(
    SSR_BROWSE_DISCOVER_ROWS.map((discoverType) =>
      queryClient.prefetchQuery({
        queryKey: queryKeys.discover(discoverType, contentType),
        staleTime: STALE_TIMES.CONTENT,
        queryFn: () => fetchDiscoverServer(discoverType, contentType),
      }),
    ),
  );
}

export async function prefetchContentPage(
  queryClient: QueryClient,
  contentType: ContentBrowseScope,
  options?: { includeDiscoverRows?: boolean },
): Promise<void> {
  const includeDiscoverRows = options?.includeDiscoverRows ?? true;

  if (includeDiscoverRows) {
    await Promise.all([
      prefetchBrowseBanner(queryClient, contentType),
      prefetchBrowseDiscoverRows(queryClient, contentType),
    ]);
    return;
  }

  await prefetchBrowseBanner(queryClient, contentType);
}

export async function prefetchTaxonomies(
  queryClient: QueryClient,
): Promise<void> {
  await queryClient.prefetchQuery({
    queryKey: queryKeys.taxonomies,
    staleTime: STALE_TIMES.CONTENT,
    queryFn: async () => {
      const { data } = await customAxios.get<TaxonomiesResponse>(
        requests.fetchTaxonomies(),
      );
      return normalizeTaxonomiesServer(data.data);
    },
  });
}

export async function createBrowseServerQueryClient(
  contentType: ContentBrowseScope,
  options?: { includeDiscoverRows?: boolean },
): Promise<QueryClient> {
  const queryClient = new QueryClient();
  await prefetchContentPage(queryClient, contentType, options);
  return queryClient;
}

function personsSearchNextPage(lastPage: PersonsSearchPage): number | undefined {
  return lastPage.pagination.hasNext
    ? lastPage.requestedPage + 1
    : undefined;
}

/** First page of the performers browse list (sort/direction from URL). */
export async function prefetchPersonsBrowseList(
  queryClient: QueryClient,
  query: string,
  sort: PersonListSort,
  direction: PersonSortDirection,
): Promise<void> {
  await queryClient.prefetchInfiniteQuery({
    queryKey: queryKeys.personsSearch(query, sort, direction),
    staleTime: STALE_TIMES.CONTENT,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      fetchPersonsListPage(query, sort, direction, Number(pageParam)),
    getNextPageParam: personsSearchNextPage,
  });
}

export async function createPornstarsServerQueryClient(
  query: string,
  sort: PersonListSort,
  direction: PersonSortDirection,
): Promise<QueryClient> {
  const queryClient = new QueryClient();
  await prefetchPersonsBrowseList(queryClient, query, sort, direction);
  return queryClient;
}

export async function createTaxonomyServerQueryClient(): Promise<QueryClient> {
  const queryClient = new QueryClient();
  await prefetchTaxonomies(queryClient);
  return queryClient;
}
