import { useState, useEffect } from "react";
import { SubtitleCue } from "@/types/video";
import { logger } from "@/lib/logger/logger";
import {
  parseVTT,
  getCurrentSubtitle,
  resolveMediaUrl,
} from "@/utils/videoHelpers";
import { SubtitleTrack } from "@/types/playback";
import type { PlaybackClock } from "./playbackClock";
import { usePlaybackClockSnapshot } from "./usePlaybackClock";

export function useSubtitles(
  subtitleTracks: SubtitleTrack[],
  selectedTrackId: string | null,
  clock: PlaybackClock,
) {
  const { currentTime } = usePlaybackClockSnapshot(clock);
  const [subtitleCues, setSubtitleCues] = useState<SubtitleCue[]>([]);
  const [currentSubtitle, setCurrentSubtitle] = useState<string>("");

  useEffect(() => {
    if (!selectedTrackId || selectedTrackId === "off") {
      setSubtitleCues([]);
      setCurrentSubtitle("");
      return;
    }

    const track = subtitleTracks.find((t) => t.id === selectedTrackId);
    if (!track) return;

    const fullUrl = resolveMediaUrl(track.url);

    let cancelled = false;
    fetch(fullUrl)
      .then((res) => res.text())
      .then((vttText) => {
        if (cancelled) return;
        setSubtitleCues(parseVTT(vttText));
      })
      .catch((err) => {
        logger.error("Failed to load subtitles:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTrackId, subtitleTracks]);

  useEffect(() => {
    if (subtitleCues.length === 0) {
      setCurrentSubtitle("");
      return;
    }

    const subtitle = getCurrentSubtitle(subtitleCues, currentTime);
    setCurrentSubtitle((prev) => (prev === subtitle ? prev : subtitle));
  }, [currentTime, subtitleCues]);

  return { currentSubtitle };
}