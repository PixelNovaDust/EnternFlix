import { useQuery } from "@tanstack/react-query";
import type { PersonDetailData } from "@/services/content/personContent";
import { queryKeys } from "@/lib/query/queryKeys";
import { fetchPersonData } from "@/services/content/personContent";

export const usePerson = (id: string, enabled: boolean = true) => {
  return useQuery<PersonDetailData, Error>({
    queryKey: queryKeys.person(id),
    queryFn: () => fetchPersonData(id),
    enabled: enabled && !!id,
    retry: 2,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: (query) => {
      if (query.state.data?.seededFromList) return "always";
      return query.isStale();
    },
  });
};
