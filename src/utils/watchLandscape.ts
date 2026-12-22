/** Narrow viewports: touch-first watch gestures and layout helpers. */
export const WATCH_LANDSCAPE_MEDIA_QUERY = "(max-width: 1023px)";

/** When true, watch UI rotates into landscape layout (all screen sizes). */
export const WATCH_PORTRAIT_MEDIA_QUERY = "(orientation: portrait)";

type OrientableScreen = ScreenOrientation & {
  lock?: (orientation: "landscape") => Promise<void>;
  unlock?: () => void;
};

export function isWatchLandscapeViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(WATCH_LANDSCAPE_MEDIA_QUERY).matches;
}

export async function lockWatchLandscapeOrientation(): Promise<void> {
  const orientation = screen.orientation as OrientableScreen | undefined;
  if (!orientation?.lock) return;
  try {
    await orientation.lock("landscape");
  } catch {
    // Requires user gesture or fullscreen on some browsers; CSS fallback still applies.
  }
}

export function unlockWatchLandscapeOrientation(): void {
  const orientation = screen.orientation as OrientableScreen | undefined;
  if (!orientation?.unlock) return;
  try {
    orientation.unlock();
  } catch {
    // ignore
  }
}