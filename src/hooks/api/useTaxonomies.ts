import { useQuery } from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import { queryKeys } from "@/lib/query/queryKeys";
import type { TaxonomiesData, TaxonomiesResponse } from "@/types/taxonomy";
import { STALE_TIMES } from "@/constants/common";

function normalizeTaxonomies(payload: TaxonomiesData | null): TaxonomiesData {
  return {
    specialties: Array.isArray(payload?.specialties) ? payload.specialties : [],
    categories: Array.isArray(payload?.categories) ? payload.categories : [],
    genres: Array.isArray(payload?.genres) ? payload.genres : [],
    tags: Array.isArray(payload?.tags) ? payload.tags : [],
  };
}

export function useTaxonomies(enabled: boolean = true) {
  return useQuery<TaxonomiesData, Error>({
    queryKey: queryKeys.taxonomies,
    staleTime: STALE_TIMES.CONTENT,
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await customAxios.get<TaxonomiesResponse>(
        requests.fetchTaxonomies(),
        { signal },
      );
      return normalizeTaxonomies(data.data);
    },
  });
}
