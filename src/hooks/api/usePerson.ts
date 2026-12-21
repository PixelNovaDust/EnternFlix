import { useQuery } from "@tanstack/react-query";
import type { PersonDetailData } from "@/services/content/personContent";
import { queryKeys } from "@/lib/query/queryKeys";
import { retryDelay, shouldRetryQuery } from "@/lib/query/retryPolicy";
import { fetchPersonData } from "@/services/content/personContent";

export const usePerson = (id: string, enabled: boolean = true) => {
  return useQuery<PersonDetailData, Error>({
    queryKey: queryKeys.person(id),
    queryFn: ({ signal }) => fetchPersonData(id, signal),
    enabled: enabled && !!id,
    retry: (failureCount, error) => shouldRetryQuery(failureCount, error, 2),
    retryDelay,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: (query) => {
      if (query.state.data?.seededFromList) return "always";
      return query.isStale();
    },
  });
};
