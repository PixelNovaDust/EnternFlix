"use client";

import { forwardRef, useEffect, useRef } from "react";
import { createPreviewHlsConfig } from "@/lib/video/hlsClientConfig";
import type { PreviewVideoProps } from "./previewVideoTypes";
import { usePendingPreviewPlay } from "./previewVideoPlayback";
import { usePreviewVideoRef } from "./usePreviewVideoRef";
import { safePlay } from "@/utils/videoPlayback";

/** HLS-only preview player; loads `hls.js` dynamically when mounted. */
const PreviewHlsVideo = forwardRef<HTMLVideoElement, PreviewVideoProps>(
  function PreviewHlsVideo(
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
    const hlsRef = useRef<import("hls.js").default | null>(null);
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
      let manifestFallback: ReturnType<typeof setTimeout> | undefined;
      let detachFragBuffered: (() => void) | undefined;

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

      const setup = async () => {
        const Hls = (await import("hls.js")).default;
        if (cancelled) return;

        if (Hls.isSupported()) {
          const hls = new Hls(createPreviewHlsConfig());
          hlsRef.current = hls;
          hls.loadSource(src);
          hls.attachMedia(video);

          let bufferedMain = false;

          const onFragBuffered = (
            _event: string,
            data: { frag?: { type?: string } },
          ) => {
            if (bufferedMain || cancelled) return;
            if (data.frag?.type !== "main") return;
            bufferedMain = true;
            if (manifestFallback) clearTimeout(manifestFallback);
            attemptPlayOnce();
            notifyReady();
          };

          hls.on(Hls.Events.FRAG_BUFFERED, onFragBuffered);
          detachFragBuffered = () => {
            hls.off(Hls.Events.FRAG_BUFFERED, onFragBuffered);
          };

          manifestFallback = setTimeout(() => {
            if (!playAttemptedRef.current) {
              attemptPlayOnce();
              notifyReady();
            }
          }, 1200);
          return;
        }

        if (video.canPlayType("application/vnd.apple.mpegurl") !== "") {
          video.src = src;
          video.addEventListener(
            "canplay",
            () => {
              attemptPlayOnce();
              notifyReady();
            },
            { once: true },
          );
        }
      };

      void setup();

      return () => {
        cancelled = true;
        if (manifestFallback) clearTimeout(manifestFallback);
        detachFragBuffered?.();
        const hls = hlsRef.current;
        if (hls) {
          hls.destroy();
          hlsRef.current = null;
        }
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

export default PreviewHlsVideo;