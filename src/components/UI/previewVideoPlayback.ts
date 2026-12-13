import { useCallback, useRef } from "react";
import { runAfterPlaySettles, safePlay } from "@/utils/videoPlayback";

export function usePendingPreviewPlay() {
  const pendingPlayRef = useRef<Promise<void> | null>(null);

  const attemptPlay = useCallback((video: HTMLVideoElement, muted: boolean) => {
    video.muted = muted;
    const pending = safePlay(video).catch(() => {
      video.muted = true;
      return safePlay(video);
    });
    pendingPlayRef.current = pending;
    void pending.finally(() => {
      if (pendingPlayRef.current === pending) {
        pendingPlayRef.current = null;
      }
    });
    return pending;
  }, []);

  const pauseAndReset = useCallback((video: HTMLVideoElement, resetSrc: boolean) => {
    runAfterPlaySettles(pendingPlayRef.current, () => {
      video.pause();
      if (resetSrc) {
        video.removeAttribute("src");
        video.load();
      }
    });
  }, []);

  return { attemptPlay, pauseAndReset };
}