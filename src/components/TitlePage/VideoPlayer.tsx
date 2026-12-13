"use client";

import { useEffect, useMemo, useCallback } from "react";
import RemoteImage from "@/components/UI/RemoteImage";
import PreviewVideo from "@/components/UI/PreviewVideo";
import { TitleVideoPlayerProps } from "@/types/title";
import { getImageUrl } from "@/utils/movieHelpers";
import { constructVideoUrl } from "@/utils/videoHelpers";
import { usePreviewHlsPlayback } from "@/hooks/video/usePreviewHlsPlayback";
import { usePreviewVideoUrl } from "@/hooks/video/usePreviewVideoUrl";

export default function VideoPlayer({
  data,
  showVideo,
  isMuted,
  videoRef,
  previewVideoPath,
  onVideoEnded,
  onVideoLoaded,
}: TitleVideoPlayerProps) {
  const {
    showPreviewVisual,
    resetForNewSource,
    handleVideoEnd,
    handleFirstFrame,
    handlePreviewPlay,
  } = usePreviewHlsPlayback({
    videoRef,
    onEnded: onVideoEnded,
    onFirstFrame: () => onVideoLoaded?.(),
  });

  const resolvedPreviewUrl = usePreviewVideoUrl(
    data,
    Boolean(data) && !previewVideoPath,
  );

  const videoUrl = useMemo(() => {
    if (!data) return null;
    if (previewVideoPath) {
      return constructVideoUrl(previewVideoPath);
    }
    return resolvedPreviewUrl;
  }, [data, previewVideoPath, resolvedPreviewUrl]);

  useEffect(() => {
    if (videoUrl) {
      resetForNewSource();
    }
  }, [videoUrl, resetForNewSource]);

  useEffect(() => {
    if (videoRef?.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted, videoRef]);

  const handlePlay = useCallback(() => {
    handlePreviewPlay();
    const currentTime = videoRef?.current?.currentTime ?? 0;
    if (currentTime > 0) {
      onVideoLoaded?.();
    }
  }, [handlePreviewPlay, onVideoLoaded, videoRef]);

  const backdropUrl = getImageUrl(data.backdropPath || "", "original");

  return (
    <>
      <RemoteImage
        className={`absolute inset-0 w-full h-full object-cover object-center brightness-[60%] transition-opacity duration-[1500ms] ease-in-out ${
          showPreviewVisual ? "opacity-0" : "opacity-100"
        }`}
        src={backdropUrl || null}
        alt={`${data.title ?? ""} backdrop`}
        fill
        sizes="100vw"
        priority
        fallbackClassName="rounded-none bg-zinc-900"
      />

      {showVideo && videoUrl && (
        <PreviewVideo
          ref={videoRef}
          src={videoUrl}
          muted={isMuted}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[1500ms] ease-in-out ${
            showPreviewVisual ? "opacity-100" : "opacity-0"
          }`}
          onPlay={handlePlay}
          onTimeUpdate={handleFirstFrame}
          onEnded={handleVideoEnd}
        />
      )}
    </>
  );
}