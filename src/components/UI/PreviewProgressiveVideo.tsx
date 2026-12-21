"use client";

import { forwardRef, useEffect, useRef } from "react";
import type { PreviewVideoProps } from "./previewVideoTypes";
import { usePendingPreviewPlay } from "./previewVideoPlayback";
import { usePreviewVideoRef } from "./usePreviewVideoRef";
import { safePlay } from "@/utils/videoPlayback";

const PreviewProgressiveVideo = forwardRef<HTMLVideoElement, PreviewVideoProps>(
  function PreviewProgressiveVideo(
    {
      src,
      className,
      muted = true,
      paused = false,
      onReady,
      onEnded,
      onPlay,
      onPause,
      onTimeUpdate,
    },
    ref,
  ) {
    const videoRef = usePreviewVideoRef(ref);
    const readyNotifiedRef = useRef(false);
    const playAttemptedRef = useRef(false);
    const frameReportedRef = useRef(false);
    const mutedRef = useRef(muted);
    const onReadyRef = useRef(onReady);
    const onTimeUpdateRef = useRef(onTimeUpdate);
    const { attemptPlay, pauseAndReset } = usePendingPreviewPlay();

    useEffect(() => {
      mutedRef.current = muted;
    }, [muted]);

    useEffect(() => {
      onReadyRef.current = onReady;
    }, [onReady]);

    useEffect(() => {
      onTimeUpdateRef.current = onTimeUpdate;
    }, [onTimeUpdate]);

    useEffect(() => {
      const video = videoRef.current;
      if (!video || !src) return;

      readyNotifiedRef.current = false;
      playAttemptedRef.current = false;
      frameReportedRef.current = false;
      let cancelled = false;

      const notifyReady = () => {
        if (cancelled || readyNotifiedRef.current) return;
        readyNotifiedRef.current = true;
        onReadyRef.current?.();
      };

      const attemptPlayOnce = () => {
        if (cancelled || playAttemptedRef.current) return;
        playAttemptedRef.current = true;
        void attemptPlay(video, mutedRef.current);
      };

      video.src = src;
      const onLoaded = () => {
        attemptPlayOnce();
        notifyReady();
      };
      video.addEventListener("loadeddata", onLoaded, { once: true });

      return () => {
        cancelled = true;
        video.removeEventListener("loadeddata", onLoaded);
        pauseAndReset(video, true);
      };
    }, [src, videoRef, attemptPlay, pauseAndReset]);

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = muted;
    }, [muted, videoRef]);

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      if (paused) {
        video.pause();
        return;
      }
      if (playAttemptedRef.current && !video.ended) {
        void safePlay(video);
      }
    }, [paused, videoRef]);

    return (
      <video
        ref={videoRef}
        className={className}
        muted={muted}
        playsInline
        preload="auto"
        disablePictureInPicture
        onEnded={onEnded}
        onPlay={onPlay}
        onPause={onPause}
        onPlaying={(event) => {
          if (frameReportedRef.current) return;
          const currentTime = event.currentTarget.currentTime;
          frameReportedRef.current = true;
          onTimeUpdateRef.current?.(currentTime > 0 ? currentTime : 0.001);
        }}
        onTimeUpdate={(event) => {
          if (frameReportedRef.current) return;
          const currentTime = event.currentTarget.currentTime;
          if (currentTime <= 0) return;
          frameReportedRef.current = true;
          onTimeUpdateRef.current?.(currentTime);
        }}
      />
    );
  },
);

export default PreviewProgressiveVideo;