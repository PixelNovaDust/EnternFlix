import { useQuery } from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import { queryKeys } from "@/lib/query/queryKeys";
import type { ApiResponse } from "@/types/api";
import type { SocialPlatform } from "@/types/social";

export function useSocialPlatform(platformId: string, enabled: boolean = true) {
  return useQuery<SocialPlatform, Error>({
    queryKey: queryKeys.socialPlatform(platformId),
    queryFn: async () => {
      const { data } = await customAxios.get<ApiResponse<SocialPlatform>>(
        requests.fetchSocialPlatformById(platformId),
      );

      if (!data.data) {
        throw new Error("Social platform not found");
      }

      return data.data;
    },
    enabled: enabled && !!platformId,
    staleTime: 60 * 60 * 1000,
    gcTime: 2 * 60 * 60 * 1000,
  });
}
