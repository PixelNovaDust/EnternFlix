import type { VideoQuality } from "@/types/playback";

export function parseQualityNameToHeight(name: string | undefined): number | undefined {
  if (!name?.trim()) return undefined;
  if (name.trim().toLowerCase() === "auto") return undefined;
  const match = name.match(/(\d{3,4})\s*p/i);
  if (match) return Number(match[1]);
  const res = name.match(/x(\d{3,4})$/i);
  if (res) return Number(res[1]);
  return undefined;
}

/** Maps API default quality to hls.js manifest level index (by height), not API array order. */
export const PLAYBACK_QUALITY_AUTO = "auto" as const;

export type PlaybackQualitySelection =
  | typeof PLAYBACK_QUALITY_AUTO
  | string;

/** Finds the closest hls.js level for an API quality name (e.g. 720p). */
export function matchQualityNameToLevelIndex(
  levels: ReadonlyArray<{ height?: number }>,
  qualityName: string,
): number | undefined {
  const target = parseQualityNameToHeight(qualityName);
  if (!target || levels.length === 0) return undefined;

  let bestIdx = 0;
  let bestDistance = Infinity;
  for (let i = 0; i < levels.length; i++) {
    const height = levels[i]?.height ?? 0;
    if (height === target) return i;
    if (height <= 0) continue;
    const distance = Math.abs(height - target);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function manifestLevelCapIndex(
  levels: ReadonlyArray<{ height?: number }>,
  maxQualityName: string | undefined,
): number | undefined {
  const targetHeight = parseQualityNameToHeight(maxQualityName);
  if (!targetHeight || levels.length === 0) return undefined;

  let cap = 0;
  for (let i = 0; i < levels.length; i++) {
    const height = levels[i]?.height ?? 0;
    if (height > 0 && height <= targetHeight) {
      cap = i;
    }
  }
  return cap;
}