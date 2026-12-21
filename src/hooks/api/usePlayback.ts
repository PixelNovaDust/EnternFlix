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
import { retryDelay, shouldRetryQuery } from "@/lib/query/retryPolicy";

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
  signal?: AbortSignal,
): Promise<PlaybackData> {
  const response = await customAxios.get<ApiResponse<PublicPlaybackPayload>>(
    requests.fetchPlayback(contentType, contentId, seasonId, episodeId),
    { _suppressNetworkErrorLog: true, signal },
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
    queryFn: ({ signal }) =>
      fetchPlaybackManifest(contentType, contentId, seasonId, episodeId, signal),
    enabled:
      enabled &&
      !!contentId &&
      !(refineLadder && refineMode === "blocking"),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: (failureCount, error) => shouldRetryQuery(failureCount, error, 2),
    retryDelay,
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
    queryFn: async ({ signal }) => {
      const manifest = manifestQuery.data!;
      try {
        const refined = await refinePlaybackOnServer(manifest, signal);
        return mergeRefinedPlayback(manifest, refined);
      } catch {
        return manifest;
      }
    },
    enabled: shouldRefine,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const blockingRefineQuery = useQuery<PlaybackData>({
    queryKey: [
      ...queryKeys.playback(contentType, contentId, seasonId, episodeId),
      "refined-blocking",
    ],
    queryFn: async ({ signal }) => {
      const manifest = await fetchPlaybackManifest(
        contentType,
        contentId,
        seasonId,
        episodeId,
        signal,
      );
      if (manifest.streaming.type !== "HLS") return manifest;
      return mergeRefinedPlayback(
        manifest,
        await refinePlaybackOnServer(manifest, signal),
      );
    },
    enabled:
      enabled &&
      !!contentId &&
      refineLadder &&
      refineMode === "blocking",
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: (failureCount, error) => shouldRetryQuery(failureCount, error, 1),
    retryDelay,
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

  const refetch =
    refineMode === "blocking"
      ? blockingRefineQuery.refetch
      : manifestQuery.refetch;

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
    refetch,
  };
};