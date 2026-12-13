import {
  useCallback,
  useRef,
  useState,
  type RefObject,
} from "react";
import { safePlay } from "@/utils/videoPlayback";

export interface UsePreviewHlsPlaybackOptions {
  videoRef: RefObject<HTMLVideoElement | null>;
  /** Called when the preview ends (after backdrop is shown again). */
  onEnded?: () => void;
  /** Called when the first video frame is shown. */
  onFirstFrame?: () => void;
}

export function usePreviewHlsPlayback({
  videoRef,
  onEnded,
  onFirstFrame,
}: UsePreviewHlsPlaybackOptions) {
  const [isMuted, setIsMuted] = useState(true);
  const [showVideoFrame, setShowVideoFrame] = useState(false);
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);

  const showPreviewVisual = showVideoFrame && !videoEnded;

  const resetPreviewState = useCallback(() => {
    setShowVideoFrame(false);
    setIsPreviewActive(false);
    setVideoEnded(false);
  }, []);

  const resetForNewSource = useCallback(() => {
    resetPreviewState();
    setIsMuted(true);
  }, [resetPreviewState]);

  const handleVideoEnd = useCallback(() => {
    setShowVideoFrame(false);
    setIsPreviewActive(false);
    setVideoEnded(true);
    onEnded?.();
  }, [onEnded]);

  const handleFirstFrame = useCallback(
    (currentTime: number) => {
      if (currentTime <= 0) return;
      setShowVideoFrame(true);
      setIsPreviewActive(true);
      onFirstFrame?.();
    },
    [onFirstFrame],
  );

  const handlePreviewReady = useCallback(() => {
    setIsPreviewActive(true);
  }, []);

  const handlePreviewPlay = useCallback(() => {
    setIsPreviewActive(true);
    setVideoEnded(false);
    const video = videoRef.current;
    if (video && video.currentTime > 0) {
      setShowVideoFrame(true);
    }
  }, [videoRef]);

  const handleReplay = useCallback(
    (event?: React.MouseEvent) => {
      event?.preventDefault();
      event?.stopPropagation();
      const video = videoRef.current;
      if (!video) return;
      setVideoEnded(false);
      setIsPreviewActive(true);
      setShowVideoFrame(true);
      video.currentTime = 0;
      void safePlay(video).catch(() => {
        setShowVideoFrame(video.currentTime > 0);
      });
    },
    [videoRef],
  );

  const toggleMute = useCallback(
    (event?: React.MouseEvent) => {
      event?.preventDefault();
      event?.stopPropagation();
      const video = videoRef.current;
      if (!video) return;

      const nextMuted = !isMuted;
      if (nextMuted) {
        video.muted = true;
        setIsMuted(true);
        if (video.currentTime > 0) {
          setShowVideoFrame(true);
          setIsPreviewActive(true);
        }
        return;
      }

      video.muted = false;
      void safePlay(video)
        .then(() => {
          setIsMuted(false);
          setShowVideoFrame(true);
          setIsPreviewActive(true);
        })
        .catch(() => {
          video.muted = true;
          setIsMuted(true);
          void safePlay(video);
          setShowVideoFrame(true);
        });
    },
    [isMuted, videoRef],
  );

  return {
    isMuted,
    setIsMuted,
    showVideoFrame,
    isPreviewActive,
    videoEnded,
    showPreviewVisual,
    resetPreviewState,
    resetForNewSource,
    handleVideoEnd,
    handleFirstFrame,
    handlePreviewReady,
    handlePreviewPlay,
    handleReplay,
    toggleMute,
  };
}

/** Stable ref wrapper when parent already owns the video ref. */
export function usePreviewHlsPlaybackWithRef() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playback = usePreviewHlsPlayback({ videoRef });
  return { videoRef, ...playback };
}