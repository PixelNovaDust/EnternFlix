"use client";

import { useEffect, useCallback } from "react";
import ResponsiveRemoteImage from "@/components/UI/ResponsiveRemoteImage";
import PreviewVideo from "@/components/UI/PreviewVideo";
import { IMAGE_SIZES } from "@/constants/images";
import { TitleVideoPlayerProps } from "@/types/title";
import { getImageUrl } from "@/utils/movieHelpers";
import { usePreviewHlsPlayback } from "@/hooks/video/usePreviewHlsPlayback";
import { usePreviewVideoUrl } from "@/hooks/video/usePreviewVideoUrl";
import { PREVIEW_VIDEO_CROSSFADE_CLASS } from "@/constants/video";
import { useClaimPreviewSession } from "@/hooks/video/usePreviewSession";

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

  const videoUrl = usePreviewVideoUrl(
    data,
    Boolean(data),
    previewVideoPath,
  );
  const previewClaimed = useClaimPreviewSession(
    "title-dialog",
    Boolean(showVideo && videoUrl),
  );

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

  const backdropUrl = getImageUrl(data.backdropPath || "");

  return (
    <div className="absolute inset-0 dialog-hero-media-mask">
      <ResponsiveRemoteImage
        className={`absolute inset-0 w-full h-full object-cover object-center ${PREVIEW_VIDEO_CROSSFADE_CLASS} ${
          showPreviewVisual ? "opacity-0" : "opacity-100"
        }`}
        src={backdropUrl || null}
        alt={`${data.title ?? ""} backdrop`}
        fill
        priority
        sizes={IMAGE_SIZES.DIALOG_BANNER_HERO}
        fallbackClassName="rounded-none bg-zinc-900"
      />

      {previewClaimed && showVideo && videoUrl && (
        <PreviewVideo
          ref={videoRef}
          src={videoUrl}
          muted={isMuted}
          className={`absolute inset-0 w-full h-full object-cover object-center ${PREVIEW_VIDEO_CROSSFADE_CLASS} ${
            showPreviewVisual ? "opacity-100" : "opacity-0"
          }`}
          onPlay={handlePlay}
          onTimeUpdate={handleFirstFrame}
          onEnded={handleVideoEnd}
        />
      )}
    </div>
  );
}