import { useEffect, useState } from "react";
import {
  WATCH_LANDSCAPE_MEDIA_QUERY,
  lockWatchLandscapeOrientation,
  unlockWatchLandscapeOrientation,
} from "@/utils/watchLandscape";

/** True on tablet/phone viewports; locks orientation and enables `.force-landscape` on watch. */
export function useWatchLandscapeMode(): boolean {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(WATCH_LANDSCAPE_MEDIA_QUERY);
    const sync = () => setActive(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!active) return;
    void lockWatchLandscapeOrientation();
    return () => unlockWatchLandscapeOrientation();
  }, [active]);

  return active;
}