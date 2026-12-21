import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { ApiResponse } from "@/types/api";
import { extractContentItems } from "@/services/content/contentAdapter";
import {
  normalizePersonListItem,
  type PublicPersonListItem,
} from "@/services/content/personAdapter";
import type { Movie, PersonListItem } from "@/types/movie";
import type {
  GlobalSearchFilterParams,
  PublicGlobalSearchResponse,
} from "@/types/search";

export interface GlobalSearchResult {
  scope: PublicGlobalSearchResponse["scope"];
  persons: PersonListItem[];
  contents: Movie[];
  personsPagination: PublicGlobalSearchResponse["persons"]["pagination"];
  contentsPagination: PublicGlobalSearchResponse["contents"]["pagination"];
}

function emptyPagination(page: number, size: number) {
  return {
    page,
    size,
    totalElements: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  };
}

export async function fetchGlobalSearch(
  options: GlobalSearchFilterParams & {
    page?: number;
    size?: number;
    signal?: AbortSignal;
  },
): Promise<GlobalSearchResult> {
  const page = options.page ?? 1;
  const size = options.size ?? 20;
  const { data } = await customAxios.get<
    ApiResponse<PublicGlobalSearchResponse>
  >(
    requests.fetchGlobalSearch({
      q: options.q,
      category: options.category,
      specialty: options.specialty,
      genre: options.genre,
      taxonomy: options.taxonomy,
      studio: options.studio,
      person: options.person,
      contentType: options.contentType,
      page,
      size,
      sort: options.sort,
      direction: options.direction,
    }),
    {
      _suppressNetworkErrorLog: true,
      _suppressServerErrorLog: true,
      signal: options.signal,
    },
  );

  const payload = data.data;
  if (!payload) {
    return {
      scope: { persons: true, contents: true },
      persons: [],
      contents: [],
      personsPagination: emptyPagination(page, size),
      contentsPagination: emptyPagination(page, size),
    };
  }

  const personItems = (payload.persons?.items ?? []) as PublicPersonListItem[];
  const contentItems = extractContentItems(
    (payload.contents?.items ?? null) as Parameters<
      typeof extractContentItems
    >[0],
  );

  return {
    scope: payload.scope ?? { persons: true, contents: true },
    persons: personItems.map(normalizePersonListItem),
    contents: contentItems,
    personsPagination: payload.persons?.pagination ?? emptyPagination(page, size),
    contentsPagination:
      payload.contents?.pagination ?? emptyPagination(page, size),
  };
}