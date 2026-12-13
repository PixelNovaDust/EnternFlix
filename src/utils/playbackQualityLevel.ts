import type { VideoQuality } from "@/types/playback";

/** Maps API default quality name to hls.js start level index (manifest order). */
export function preferredHlsStartLevelIndex(
  qualities: VideoQuality[] | undefined,
  defaultQuality: string | undefined,
): number | undefined {
  if (!qualities?.length || !defaultQuality?.trim()) return undefined;
  const idx = qualities.findIndex(
    (q) => q.name.trim().toLowerCase() === defaultQuality.trim().toLowerCase(),
  );
  return idx >= 0 ? idx : undefined;
}