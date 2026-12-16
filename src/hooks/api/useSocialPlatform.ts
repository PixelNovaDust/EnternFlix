import { useQuery } from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import { queryKeys } from "@/lib/query/queryKeys";
import type { ApiResponse } from "@/types/api";
import type { SocialPlatform } from "@/types/social";

export function useSocialPlatform(
  platformSlug: string,
  enabled: boolean = true,
) {
  const slug = platformSlug.trim();
  return useQuery<SocialPlatform, Error>({
    queryKey: queryKeys.socialPlatform(slug),
    queryFn: async () => {
      const { data } = await customAxios.get<ApiResponse<SocialPlatform>>(
        requests.fetchSocialPlatformById(slug),
        {
          _suppressNetworkErrorLog: true,
          _suppressServerErrorLog: true,
        },
      );

      if (!data.data) {
        throw new Error("Social platform not found");
      }

      return data.data;
    },
    enabled: enabled && slug.length > 0,
    retry: false,
    staleTime: 60 * 60 * 1000,
    gcTime: 2 * 60 * 60 * 1000,
  });
}
