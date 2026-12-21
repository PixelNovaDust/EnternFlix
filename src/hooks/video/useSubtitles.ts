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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear subtitles immediately when turned off
      setSubtitleCues([]);
      setCurrentSubtitle("");
      return;
    }

    const track = subtitleTracks.find((t) => t.id === selectedTrackId);
    if (!track) {
      setSubtitleCues([]);
      setCurrentSubtitle("");
      return;
    }

    const fullUrl = resolveMediaUrl(track.url);
    const controller = new AbortController();

    fetch(fullUrl, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Subtitle fetch failed (${res.status})`);
        }
        return res.text();
      })
      .then((vttText) => {
        if (controller.signal.aborted) return;
        setSubtitleCues(parseVTT(vttText));
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        logger.error("Failed to load subtitles:", err);
        setSubtitleCues([]);
        setCurrentSubtitle("");
      });

    return () => {
      controller.abort();
    };
  }, [selectedTrackId, subtitleTracks]);

  useEffect(() => {
    if (subtitleCues.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear active cue when cue list empties
      setCurrentSubtitle("");
      return;
    }

    const subtitle = getCurrentSubtitle(subtitleCues, currentTime);
    setCurrentSubtitle((prev) => (prev === subtitle ? prev : subtitle));
  }, [currentTime, subtitleCues]);

  return { currentSubtitle };
}