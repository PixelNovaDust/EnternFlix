"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useDeferredPreviewStart } from "@/hooks/ui/useDeferredPreviewStart";
import { usePlayback } from "@/hooks/api/usePlayback";
import { sbpTypeToPlaybackScope } from "@/constants/contentTypes";
import {
  resolvePlaybackQualityIconTier,
  type PlaybackQualityIconTier,
} from "@/services/playback/playbackQuality";
import type { Movie } from "@/types/movie";

const TitleDialogPreviewPathContext = createContext<string | undefined>(
  undefined,
);

const TitleDialogPlaybackQualityContext =
  createContext<PlaybackQualityIconTier | null>(null);

export function TitleDialogPlaybackProvider({
  movie,
  children,
}: {
  movie: Movie | undefined;
  children: ReactNode;
}) {
  const contentId = movie?.id != null ? String(movie.id) : "";
  const scope = sbpTypeToPlaybackScope(movie?.contentType);
  const [previewBoost, setPreviewBoost] = useState(false);
  const playbackReady = useDeferredPreviewStart(
    Boolean(contentId),
    3000,
    previewBoost,
  );
  const { data } = usePlayback(
    scope,
    contentId,
    playbackReady,
    null,
    null,
    { refineLadder: false },
  );

  const previewPath = data?.preview?.path;
  const qualityTier = useMemo(
    () => resolvePlaybackQualityIconTier(data),
    [data?.maxResolution, data?.video?.qualities],
  );

  return (
    <TitleDialogPreviewPathContext.Provider value={previewPath}>
      <TitleDialogPlaybackQualityContext.Provider value={qualityTier}>
        <div onPointerEnter={() => setPreviewBoost(true)}>{children}</div>
      </TitleDialogPlaybackQualityContext.Provider>
    </TitleDialogPreviewPathContext.Provider>
  );
}

export function useTitleDialogPreviewPath(): string | undefined {
  return useContext(TitleDialogPreviewPathContext);
}

export function useTitleDialogPlaybackQualityTier(): PlaybackQualityIconTier | null {
  return useContext(TitleDialogPlaybackQualityContext);
}