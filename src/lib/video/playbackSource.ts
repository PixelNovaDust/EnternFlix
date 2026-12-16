import type { PlaybackData } from "@/types/playback";
import { resolveMediaUrl } from "@/utils/videoHelpers";

export function withImmediateHlsSource(playback: PlaybackData): PlaybackData {
  if (playback.streaming.playbackSourceUrl) {
    return playback;
  }
  if (playback.streaming.type !== "HLS") {
    return {
      ...playback,
      streaming: {
        ...playback.streaming,
        playbackSourceUrl: resolveMediaUrl(playback.streaming.masterPlaylist),
      },
    };
  }
  return {
    ...playback,
    streaming: {
      ...playback.streaming,
      playbackSourceUrl: resolveMediaUrl(playback.streaming.masterPlaylist),
    },
  };
}

export function mergeRefinedPlayback(
  manifest: PlaybackData,
  refined: PlaybackData,
): PlaybackData {
  return {
    ...refined,
    subtitles: refined.subtitles ?? manifest.subtitles,
    seekSprite: refined.seekSprite ?? manifest.seekSprite,
    info: refined.info ?? manifest.info,
  };
}