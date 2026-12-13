import { useQuery } from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { Person } from "@/types/movie";
import type { ApiResponse } from "@/types/api";
import { queryKeys } from "@/lib/query/queryKeys";
import {
  normalizePerson,
  type PublicPerson,
} from "@/services/content/personAdapter";

export const usePerson = (id: string, enabled: boolean = true) => {
  return useQuery<Person, Error>({
    queryKey: queryKeys.person(id),
    queryFn: async () => {
      if (!id) {
        throw new Error("Person ID is required");
      }
      const response = await customAxios.get<ApiResponse<PublicPerson>>(
        requests.fetchPersonById(id),
      );
      if (!response.data.data) {
        throw new Error("Person not found");
      }
      return normalizePerson(response.data.data);
    },
    enabled: enabled && !!id,
    retry: 2,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
