import { useEffect, useState } from "react";
import { WATCH_PORTRAIT_MEDIA_QUERY } from "@/utils/watchLandscape";

/**
 * Returns whether the viewport is portrait while fullscreen landscape fallback
 * is enabled (apply `.force-landscape` CSS when true).
 */
export function useWatchLandscapeMode(enabled: boolean = false): boolean {
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const mq = window.matchMedia(WATCH_PORTRAIT_MEDIA_QUERY);
    const sync = () => setIsPortrait(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [enabled]);

  return enabled && isPortrait;
}