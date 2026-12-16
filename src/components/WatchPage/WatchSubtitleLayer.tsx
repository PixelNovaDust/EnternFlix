"use client";

import { memo } from "react";
import type { SubtitleTrack } from "@/types/playback";
import type { PlaybackClock } from "@/hooks/video/playbackClock";
import { useSubtitles } from "@/hooks/video/useSubtitles";
import SubtitleDisplay from "./SubtitleDisplay";

interface WatchSubtitleLayerProps {
  clock: PlaybackClock;
  tracks: SubtitleTrack[];
  selectedTrackId: string | null;
}

function WatchSubtitleLayer({
  clock,
  tracks,
  selectedTrackId,
}: WatchSubtitleLayerProps) {
  const { currentSubtitle } = useSubtitles(tracks, selectedTrackId, clock);
  return <SubtitleDisplay subtitle={currentSubtitle} />;
}

export default memo(WatchSubtitleLayer);