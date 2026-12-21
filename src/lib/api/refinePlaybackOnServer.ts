import type { PlaybackData } from "@/types/playback";
import { LADDER_REFINE_TIMEOUTS } from "@/lib/video/ladderRefineConstants";
import { shouldSkipClientLadderRefine } from "@/lib/video/ladderRefineService";

const REFINE_PLAYBACK_API = "/api/media/refine-playback";

export async function refinePlaybackOnServer(
  playback: PlaybackData,
  callerSignal?: AbortSignal,
): Promise<PlaybackData> {
  if (shouldSkipClientLadderRefine(playback)) {
    return playback;
  }

  const timeoutSignal = AbortSignal.timeout(
    LADDER_REFINE_TIMEOUTS.CLIENT_REFINE_MS,
  );
  const signal = callerSignal
    ? AbortSignal.any([callerSignal, timeoutSignal])
    : timeoutSignal;

  const res = await fetch(REFINE_PLAYBACK_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      durationSec: playback.durationSec,
      streaming: playback.streaming,
      video: playback.video,
      audio: playback.audio,
      thumbnails: playback.thumbnails,
      defaultLanguage: playback.defaultLanguage,
      maxResolution: playback.maxResolution,
    }),
    signal,
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(payload?.error ?? "Failed to refine playback ladder");
  }

  const data = (await res.json()) as { playback: PlaybackData };
  return data.playback;
}