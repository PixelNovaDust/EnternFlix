import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { sbpTypeToPlaybackScope } from "@/constants/contentTypes";
import type { SbpContentType } from "@/constants/contentTypes";
import { queryKeys } from "@/lib/query/queryKeys";
import { fetchPlaybackManifest } from "@/hooks/api/usePlayback";

/** Warm playback manifest before navigating to /watch (reduces first-load errors). */
export function usePrefetchWatchPlayback() {
  const queryClient = useQueryClient();

  return useCallback(
    (
      contentId: string,
      contentType?: SbpContentType | string | null,
      seasonId?: string | null,
      episodeId?: string | null,
    ) => {
      const scope = sbpTypeToPlaybackScope(contentType);
      void queryClient.prefetchQuery({
        queryKey: [
          ...queryKeys.playback(scope, contentId, seasonId, episodeId),
          "manifest",
        ],
        queryFn: () =>
          fetchPlaybackManifest(scope, contentId, seasonId, episodeId),
        staleTime: 1000 * 60 * 5,
      });
      void import("@/components/WatchPage/WatchPageContent");
    },
    [queryClient],
  );
}