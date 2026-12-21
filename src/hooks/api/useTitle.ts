import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/queryKeys";
import { retryDelay, shouldRetryQuery } from "@/lib/query/retryPolicy";
import { fetchTitleData } from "@/services/content/titleContent";

export type { MediaType, TitleData } from "@/services/content/titleContent";

const TITLE_QUERY_STALE_MS = 5 * 60 * 1000;

export const useTitle = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.title(id),
    queryFn: ({ signal }) => fetchTitleData(id, signal),
    enabled: !!id && enabled,
    staleTime: TITLE_QUERY_STALE_MS,
    gcTime: 10 * 60 * 1000,
    retry: (failureCount, error) => shouldRetryQuery(failureCount, error, 2),
    retryDelay,
    refetchOnMount: (query) => {
      if (query.state.data?.seededFromList) return "always";
      return query.isStale();
    },
  });
};