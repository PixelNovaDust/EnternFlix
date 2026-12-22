import { useState, useEffect, useCallback, RefObject } from "react";
import {
  lockWatchLandscapeOrientation,
  unlockWatchLandscapeOrientation,
} from "@/utils/watchLandscape";

export function useFullscreen(containerRef: RefObject<HTMLElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const inFullscreen = !!document.fullscreenElement;
      setIsFullscreen(inFullscreen);
      if (inFullscreen) {
        void lockWatchLandscapeOrientation();
      } else {
        unlockWatchLandscapeOrientation();
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      unlockWatchLandscapeOrientation();
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        const el = containerRef.current;
        if (el?.requestFullscreen) {
          await el.requestFullscreen();
        } else {
          const video = el?.querySelector("video") as
            | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
            | null;
          video?.webkitEnterFullscreen?.();
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore permission / browser-blocked fullscreen transitions
    }
  }, [containerRef]);

  const exitFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  return {
    isFullscreen,
    toggleFullscreen,
    exitFullscreen,
  };
}
