import { VIDEO_CONTROLS } from "@/constants/video";

export type WatchDoubleTapZone = "left" | "center" | "right";

/** Relative X within the player bounds (0 = left edge). */
export function resolveWatchDoubleTapZone(
  relativeX: number,
  width: number,
  edgeFraction: number = VIDEO_CONTROLS.DOUBLE_TAP_EDGE_ZONE_FRACTION,
): WatchDoubleTapZone {
  if (!Number.isFinite(relativeX) || !Number.isFinite(width) || width <= 0) {
    return "center";
  }
  const clamped = Math.max(0, Math.min(relativeX, width));
  const leftBound = width * edgeFraction;
  const rightBound = width * (1 - edgeFraction);
  if (clamped < leftBound) return "left";
  if (clamped > rightBound) return "right";
  return "center";
}

export function watchDoubleTapSeekDelta(
  zone: WatchDoubleTapZone,
): number | null {
  const step = VIDEO_CONTROLS.DOUBLE_TAP_SEEK_SECONDS;
  if (zone === "left") return -step;
  if (zone === "right") return step;
  return null;
}

export function isWatchDoubleTapSeekPair(
  previousTapAtMs: number,
  previousZone: WatchDoubleTapZone,
  currentTapAtMs: number,
  currentZone: WatchDoubleTapZone,
  maxIntervalMs: number = VIDEO_CONTROLS.DOUBLE_TAP_MAX_INTERVAL_MS,
): boolean {
  if (currentZone !== "left" && currentZone !== "right") return false;
  if (currentZone !== previousZone) return false;
  const elapsed = currentTapAtMs - previousTapAtMs;
  return elapsed > 0 && elapsed <= maxIntervalMs;
}