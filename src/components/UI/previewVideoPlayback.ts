import { useCallback, useRef } from "react";
import { runAfterPlaySettles, safePlay } from "@/utils/videoPlayback";

export function usePendingPreviewPlay() {
  const pendingPlayRef = useRef<Promise<void> | null>(null);
  const generationRef = useRef(0);

  const attemptPlay = useCallback((video: HTMLVideoElement, muted: boolean) => {
    generationRef.current += 1;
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
    const gen = generationRef.current;
    const pending = pendingPlayRef.current;
    if (!pending) {
      video.pause();
      if (resetSrc) {
        video.removeAttribute("src");
        video.load();
      }
      return;
    }
    runAfterPlaySettles(pending, () => {
      // Do not wipe a newer source attached while the prior play() settled.
      if (generationRef.current !== gen) return;
      video.pause();
      if (resetSrc) {
        video.removeAttribute("src");
        video.load();
      }
    });
  }, []);

  return { attemptPlay, pauseAndReset };
}