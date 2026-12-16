import { useRef, useState, useCallback } from "react";
import { VIDEO_CONTROLS } from "@/constants/video";
import { clampVolume } from "@/utils/videoHelpers";
import { safePlay } from "@/utils/videoPlayback";

export function useVideoControls() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  const handlePlayPause = useCallback(() => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        void safePlay(videoRef.current);
      } else {
        videoRef.current.pause();
      }
    }
  }, []);

  const seekTo = useCallback((rawTime: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(rawTime)) return;
    const maxTime =
      Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : rawTime;
    const target = Math.max(0, Math.min(rawTime, maxTime - 0.1));
    if (typeof video.fastSeek === "function") {
      video.fastSeek(target);
    } else {
      video.currentTime = target;
    }
  }, []);

  const handleSeek = useCallback(
    (time: number) => {
      seekTo(time);
    },
    [seekTo],
  );

  const handleForward = useCallback(() => {
    const video = videoRef.current;
    if (video) seekTo(video.currentTime + VIDEO_CONTROLS.SEEK_FORWARD);
  }, [seekTo]);

  const handleBackward = useCallback(() => {
    const video = videoRef.current;
    if (video) seekTo(video.currentTime - VIDEO_CONTROLS.SEEK_BACKWARD);
  }, [seekTo]);

  const handleSeekBySeconds = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      if (video) seekTo(video.currentTime + seconds);
    },
    [seekTo],
  );

  const handleVolumeChange = useCallback(
    (newVolume: number) => {
      if (videoRef.current) {
        const clampedVolume = clampVolume(newVolume);
        videoRef.current.volume = clampedVolume;
        setVolume(clampedVolume);
        if (clampedVolume === 0) {
          setIsMuted(true);
        } else if (isMuted) {
          setIsMuted(false);
        }
      }
    },
    [isMuted],
  );

  const handleVolumeUp = useCallback(() => {
    handleVolumeChange(volume + VIDEO_CONTROLS.VOLUME_STEP);
  }, [volume, handleVolumeChange]);

  const handleVolumeDown = useCallback(() => {
    handleVolumeChange(volume - VIDEO_CONTROLS.VOLUME_STEP);
  }, [volume, handleVolumeChange]);

  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  }, [isMuted]);

  return {
    videoRef,
    volume,
    isMuted,
    handlePlayPause,
    handleSeek,
    handleForward,
    handleBackward,
    handleSeekBySeconds,
    handleVolumeChange,
    handleVolumeUp,
    handleVolumeDown,
    toggleMute,
  };
}
