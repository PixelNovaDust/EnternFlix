import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { ApiResponse } from "@/types/api";
import type { PersonsSearchPage } from "@/types/movie";
import {
  normalizePersonListItem,
  type PublicPersonListItem,
} from "@/services/content/personAdapter";
import { fetchGlobalSearch } from "@/services/content/globalSearch";
import type {
  PersonListSort,
  PersonSortDirection,
} from "@/constants/personSearchSort";

function buildPagination(
  pagination:
    | {
        page?: number;
        size?: number;
        totalElements?: number;
        totalPages?: number;
        hasNext?: boolean;
        hasPrevious?: boolean;
      }
    | undefined,
  requestedPage: number,
  resultCount: number,
) {
  const totalElements =
    Number(pagination?.totalElements) ||
    (requestedPage === 1 ? resultCount : 0);
  const pageSize = Number(pagination?.size) || 20;
  const totalPages =
    Number(pagination?.totalPages) ||
    Math.ceil(totalElements / Math.max(pageSize, 1));
  const hasNextByTotals = requestedPage < totalPages;
  const hasNextByFill =
    resultCount >= pageSize && totalElements > requestedPage * pageSize;

  return {
    page: Number(pagination?.page) || requestedPage,
    size: pageSize,
    totalElements,
    totalPages,
    hasNext:
      hasNextByTotals || hasNextByFill || pagination?.hasNext === true,
    hasPrevious:
      typeof pagination?.hasPrevious === "boolean"
        ? pagination.hasPrevious
        : requestedPage > 1,
  };
}

export async function fetchPersonsListPage(
  query: string,
  sort: PersonListSort,
  direction: PersonSortDirection,
  pageParam: number = 1,
  signal?: AbortSignal,
): Promise<PersonsSearchPage> {
  const requestedPage = Number(pageParam);
  const trimmedQuery = query.trim();

  if (trimmedQuery) {
    const searchResult = await fetchGlobalSearch({
      q: trimmedQuery,
      sort,
      direction,
      page: requestedPage,
      size: 20,
      signal,
    });
    return {
      results: searchResult.persons,
      requestedPage,
      pagination: buildPagination(
        searchResult.personsPagination,
        requestedPage,
        searchResult.persons.length,
      ),
    };
  }

  const endpoint = requests.fetchPersons({
    page: requestedPage,
    size: 20,
    sort,
    direction,
  });
  const { data } = await customAxios.get<ApiResponse<PublicPersonListItem[]>>(
    endpoint,
    { signal },
  );
  const results = (Array.isArray(data.data) ? data.data : []).map(
    normalizePersonListItem,
  );

  return {
    results,
    requestedPage,
    pagination: buildPagination(
      data.meta?.pagination,
      requestedPage,
      results.length,
    ),
  };
}