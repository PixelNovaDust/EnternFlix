import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { ApiResponse } from "@/types/api";
import type { PersonsSearchPage } from "@/types/movie";
import {
  normalizePersonListItem,
  type PublicPersonListItem,
} from "@/services/content/personAdapter";
import type {
  PersonListSort,
  PersonSortDirection,
} from "@/constants/personSearchSort";

export async function fetchPersonsListPage(
  query: string,
  sort: PersonListSort,
  direction: PersonSortDirection,
  pageParam: number = 1,
): Promise<PersonsSearchPage> {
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
  const pageSize = Number(pagination?.size) || 20;
  const totalPages =
    Number(pagination?.totalPages) ||
    Math.ceil(totalElements / Math.max(pageSize, 1));
  const hasNextByTotals = requestedPage < totalPages;
  const hasNextByFill =
    results.length >= pageSize &&
    totalElements > requestedPage * pageSize;

  return {
    results,
    requestedPage,
    pagination: {
      page: Number(pagination?.page) || requestedPage,
      size: pageSize,
      totalElements,
      totalPages,
      hasNext:
        hasNextByTotals ||
        hasNextByFill ||
        pagination?.hasNext === true,
      hasPrevious:
        typeof pagination?.hasPrevious === "boolean"
          ? pagination.hasPrevious
          : requestedPage > 1,
    },
  };
}