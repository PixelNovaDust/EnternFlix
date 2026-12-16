/** Tablets / phones: watch UI uses forced landscape layout below this width. */
export const WATCH_LANDSCAPE_MEDIA_QUERY = "(max-width: 1023px)";

type OrientableScreen = ScreenOrientation & {
  lock?: (orientation: "landscape") => Promise<void>;
  unlock?: () => void;
};

export function isWatchLandscapeViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(WATCH_LANDSCAPE_MEDIA_QUERY).matches;
}

export async function lockWatchLandscapeOrientation(): Promise<void> {
  if (!isWatchLandscapeViewport()) return;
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