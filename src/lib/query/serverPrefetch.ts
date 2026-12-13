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

import {
  BROWSE_SCOPE_TO_BANNER,
  type ContentBrowseScope,
  type SbpContentType,
} from "@/constants/contentTypes";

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

export async function prefetchContentPage(
  queryClient: QueryClient,
  contentType: ContentBrowseScope,
): Promise<void> {
  const bannerContentType =
    contentType === "all" ? undefined : BROWSE_SCOPE_TO_BANNER[contentType];

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: queryKeys.banner(contentType),
      staleTime: STALE_TIMES.CONTENT,
      queryFn: () => fetchBannerServer(bannerContentType),
    }),
    queryClient.prefetchQuery({
      queryKey: queryKeys.discover("recent", contentType),
      staleTime: STALE_TIMES.CONTENT,
      queryFn: () => fetchDiscoverServer("recent", contentType),
    }),
  ]);
}
