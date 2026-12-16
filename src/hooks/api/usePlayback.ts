import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { PlaybackData } from "@/types/playback";
import type { ApiResponse } from "@/types/api";
import { refinePlaybackOnServer } from "@/lib/api/refinePlaybackOnServer";
import { mergeRefinedPlayback } from "@/lib/video/playbackSource";
import { shouldSkipClientLadderRefine } from "@/lib/video/ladderRefineService";
import { normalizePlayback } from "@/services/playback/playbackAdapter";
import type { PublicPlaybackPayload } from "@/services/playback/playbackAdapter";
import { queryKeys } from "@/lib/query/queryKeys";

const shouldRefineHlsLadder = (): boolean =>
  process.env.NEXT_PUBLIC_REFINE_HLS_LADDER !== "false";

export type UsePlaybackOptions = {
  refineLadder?: boolean;
  /** `background` = play API master immediately, refine in parallel (watch). */
  refineMode?: "background" | "blocking";
};

export async function fetchPlaybackManifest(
  contentType: "movie" | "tv" | "scene",
  contentId: string,
  seasonId?: string | null,
  episodeId?: string | null,
): Promise<PlaybackData> {
  const response = await customAxios.get<ApiResponse<PublicPlaybackPayload>>(
    requests.fetchPlayback(contentType, contentId, seasonId, episodeId),
    { _suppressNetworkErrorLog: true },
  );
  const playback = normalizePlayback(response.data.data, {
    scope: contentType,
  });
  if (!playback) {
    throw new Error("Playback data unavailable");
  }
  return playback;
}

export const usePlayback = (
  contentType: "movie" | "tv" | "scene",
  contentId: string,
  enabled: boolean = true,
  seasonId?: string | null,
  episodeId?: string | null,
  options?: UsePlaybackOptions,
) => {
  const refineLadder =
    options?.refineLadder !== false && shouldRefineHlsLadder();
  const refineMode = options?.refineMode ?? "background";

  const manifestQuery = useQuery<PlaybackData>({
    queryKey: [
      ...queryKeys.playback(contentType, contentId, seasonId, episodeId),
      "manifest",
    ],
    queryFn: () =>
      fetchPlaybackManifest(contentType, contentId, seasonId, episodeId),
    enabled: enabled && !!contentId,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 3,
    retryDelay: (attempt) => Math.min(800 * 2 ** attempt, 4000),
    refetchOnWindowFocus: false,
  });

  const shouldRefine =
    refineLadder &&
    manifestQuery.isSuccess &&
    manifestQuery.data?.streaming.type === "HLS" &&
    !shouldSkipClientLadderRefine(manifestQuery.data) &&
    refineMode === "background";

  const refineQuery = useQuery<PlaybackData>({
    queryKey: [
      ...queryKeys.playback(contentType, contentId, seasonId, episodeId),
      "refined",
    ],
    queryFn: async () => {
      const manifest = manifestQuery.data!;
      try {
        const refined = await refinePlaybackOnServer(manifest);
        return mergeRefinedPlayback(manifest, refined);
      } catch {
        return manifest;
      }
    },
    enabled: shouldRefine,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const blockingRefineQuery = useQuery<PlaybackData>({
    queryKey: [
      ...queryKeys.playback(contentType, contentId, seasonId, episodeId),
      "refined-blocking",
    ],
    queryFn: async () => {
      const manifest = await fetchPlaybackManifest(
        contentType,
        contentId,
        seasonId,
        episodeId,
      );
      if (manifest.streaming.type !== "HLS") return manifest;
      return mergeRefinedPlayback(
        manifest,
        await refinePlaybackOnServer(manifest),
      );
    },
    enabled:
      enabled &&
      !!contentId &&
      refineLadder &&
      refineMode === "blocking",
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const data = useMemo(() => {
    if (refineMode === "blocking") {
      return blockingRefineQuery.data;
    }
    if (refineQuery.data) {
      return refineQuery.data;
    }
    return manifestQuery.data;
  }, [
    refineMode,
    blockingRefineQuery.data,
    refineQuery.data,
    manifestQuery.data,
  ]);

  const isLoading =
    refineMode === "blocking"
      ? blockingRefineQuery.isLoading && !blockingRefineQuery.data
      : manifestQuery.isLoading && !manifestQuery.data;

  const isRefining =
    refineMode === "background" && refineLadder && refineQuery.isFetching;

  const isError =
    refineMode === "blocking"
      ? blockingRefineQuery.isError
      : manifestQuery.isError;

  const error =
    refineMode === "blocking"
      ? blockingRefineQuery.error
      : manifestQuery.error;

  return {
    data,
    isLoading,
    isRefining,
    isFetching:
      refineMode === "blocking"
        ? blockingRefineQuery.isFetching
        : manifestQuery.isFetching || refineQuery.isFetching,
    isError,
    error,
    isSuccess: Boolean(data),
  };
};