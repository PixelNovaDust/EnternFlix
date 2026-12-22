import { useEffect, useState } from "react";
import {
  WATCH_PORTRAIT_MEDIA_QUERY,
  lockWatchLandscapeOrientation,
  unlockWatchLandscapeOrientation,
} from "@/utils/watchLandscape";

/**
 * Locks device orientation to landscape on the watch route and returns whether
 * the viewport is portrait (apply `.force-landscape` CSS when true).
 */
export function useWatchLandscapeMode(): boolean {
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(WATCH_PORTRAIT_MEDIA_QUERY);
    const sync = () => setIsPortrait(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    void lockWatchLandscapeOrientation();
    return () => unlockWatchLandscapeOrientation();
  }, []);

  return isPortrait;
}