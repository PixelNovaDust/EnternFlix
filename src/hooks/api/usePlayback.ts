import { useQuery } from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { PlaybackData } from "@/types/playback";
import type { ApiResponse } from "@/types/api";
import { normalizePlayback } from "@/services/playback/playbackAdapter";
import type { PublicPlaybackPayload } from "@/services/playback/playbackAdapter";
import { queryKeys } from "@/lib/query/queryKeys";

export const usePlayback = (
  contentType: "movie" | "tv" | "scene",
  contentId: string,
  enabled: boolean = true,
  seasonId?: string | null,
  episodeId?: string | null,
) => {
  return useQuery<PlaybackData>({
    queryKey: queryKeys.playback(contentType, contentId, seasonId, episodeId),
    queryFn: async () => {
      const response = await customAxios.get<
        ApiResponse<PublicPlaybackPayload>
      >(requests.fetchPlayback(contentType, contentId, seasonId, episodeId), {
        _suppressNetworkErrorLog: true,
      });
      const playback = normalizePlayback(response.data.data, {
        scope: contentType,
      });
      if (!playback) {
        throw new Error("Playback data unavailable");
      }
      return playback;
    },
    enabled: enabled && !!contentId,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
