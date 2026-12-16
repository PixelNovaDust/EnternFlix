import type { PlaybackData } from "@/types/playback";

function parseResolutionPixels(
  value: string,
): { width: number; height: number } | null {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return null;

  const dimMatch = /^(\d+)\s*x\s*(\d+)$/.exec(trimmed);
  if (dimMatch) {
    return {
      width: Number(dimMatch[1]),
      height: Number(dimMatch[2]),
    };
  }

  const pMatch = /^(\d{3,4})p$/.exec(trimmed);
  if (pMatch) {
    const height = Number(pMatch[1]);
    return { width: Math.round((height * 16) / 9), height };
  }

  if (trimmed.includes("8k")) return { width: 7680, height: 4320 };
  if (trimmed.includes("4k")) return { width: 3840, height: 2160 };

  return null;
}

function collectHeightsFromPlayback(data: PlaybackData): number[] {
  const heights: number[] = [];

  const add = (raw?: string) => {
    if (!raw) return;
    const parsed = parseResolutionPixels(raw);
    if (parsed) heights.push(parsed.height);
  };

  add(data.maxResolution);
  for (const quality of data.video?.qualities ?? []) {
    add(quality.resolution);
    add(quality.name);
  }

  return heights;
}

function maxHeightFromPlayback(data?: PlaybackData | null): number {
  if (!data) return 0;
  return collectHeightsFromPlayback(data).reduce(
    (top, height) => Math.max(top, height),
    0,
  );
}

export type PlaybackQualityIconTier = "2160" | "1440" | "1080" | "720" | "480";

/** Maps highest available rung to a fixed badge icon tier. */
export function resolvePlaybackQualityIconTier(
  data?: PlaybackData | null,
): PlaybackQualityIconTier | null {
  const maxHeight = maxHeightFromPlayback(data);
  if (maxHeight >= 2160) return "2160";
  if (maxHeight >= 1440) return "1440";
  if (maxHeight >= 1080) return "1080";
  if (maxHeight >= 720) return "720";
  if (maxHeight >= 480) return "480";
  return null;
}

/** Highest stream quality as a short badge (8K, 4K, FHD, HD, SD). */
export function resolvePlaybackQualityBadge(
  data?: PlaybackData | null,
): string | null {
  if (!data) return null;

  const maxHeight = maxHeightFromPlayback(data);

  if (maxHeight >= 4320) return "8K";
  if (maxHeight >= 2160) return "4K";
  if (maxHeight >= 1080) return "FHD";
  if (maxHeight >= 720) return "HD";
  if (maxHeight >= 480) return "SD";
  if (maxHeight > 0) return "SD";

  return null;
}