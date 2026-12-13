"use client";

import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import PreviewVideo from "@/components/UI/PreviewVideo";
import PreviewPlaybackControls from "@/components/UI/PreviewPlaybackControls";
import PreviewControlsHitArea from "@/components/UI/PreviewControlsHitArea";
import { useCallback, useMemo, useEffect } from "react";
import { MovieCardHoverOverlayProps } from "@/types/components";
import { usePreviewHlsPlaybackWithRef } from "@/hooks/video/usePreviewHlsPlayback";
import { usePreviewVideoUrl } from "@/hooks/video/usePreviewVideoUrl";

export default function MovieCardHoverOverlay({
  backdropUrl,
  positionClass,
  viewportPosition = "center",
  previewActive = false,
  data,
  navigateToTitle,
  handleKeyPress,
  children,
}: MovieCardHoverOverlayProps) {
  const {
    videoRef,
    isMuted,
    showPreviewVisual,
    isPreviewActive,
    videoEnded,
    resetForNewSource,
    handleVideoEnd,
    handleFirstFrame,
    handlePreviewPlay,
    handlePreviewReady,
    handleReplay,
    toggleMute,
  } = usePreviewHlsPlaybackWithRef();

  const previewEnabled = previewActive && Boolean(data?.id);
  const videoUrl = usePreviewVideoUrl(data, previewEnabled);

  useEffect(() => {
    if (previewEnabled && videoUrl) {
      resetForNewSource();
    }
  }, [previewEnabled, videoUrl, resetForNewSource]);

  useEffect(() => {
    if (!previewActive) {
      resetForNewSource();
    }
  }, [previewActive, resetForNewSource]);

  const handleOpenTitleUnlessInteractive = useCallback(
    (event: React.MouseEvent | React.KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("[data-prevent-title-open]")
      ) {
        return;
      }
      navigateToTitle();
    },
    [navigateToTitle],
  );

  const transforms = useMemo(() => {
    switch (viewportPosition) {
      case "left":
        return {
          initial: "md:scale-0 md:translate-x-[-20px] md:translate-y-0",
          hover:
            "md:group-hover/item:scale-110 md:group-hover/item:translate-x-0 md:group-hover/item:translate-y-[5vh]",
        };
      case "right":
        return {
          initial: "md:scale-0 md:translate-x-[20px] md:translate-y-0",
          hover:
            "md:group-hover/item:scale-110 md:group-hover/item:translate-x-0 md:group-hover/item:translate-y-[5vh]",
        };
      default:
        return {
          initial: "md:scale-0 md:translate-y-0",
          hover:
            "md:group-hover/item:scale-110 md:group-hover/item:translate-y-[5vh]",
        };
    }
  }, [viewportPosition]);

  return (
    <div
      className={`hidden md:block opacity-0 md:opacity-0 absolute top-0 transition-all duration-300 z-10
        md:invisible md:group-hover/item:visible md:group-hover/item:opacity-100
        ${transforms.initial} ${transforms.hover}
        w-[320px] md:w-[380px] lg:w-[420px] aspect-video
        ${positionClass}`}
    >
      <div
        className="relative w-full h-full rounded-md overflow-hidden cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label={`Open details for ${data?.title || "this title"}`}
        onClickCapture={handleOpenTitleUnlessInteractive}
        onKeyDown={(e) => handleKeyPress(e, () => handleOpenTitleUnlessInteractive(e))}
      >
        <RemoteImage
          className={`object-cover object-center w-full h-full rounded-md transition-opacity duration-[1500ms] ease-in-out ${
            showPreviewVisual ? "opacity-0" : "opacity-100"
          }`}
          fill
          sizes="(max-width: 768px) 320px, (max-width: 1024px) 380px, 420px"
          src={backdropUrl || null}
          alt={data?.title || "Movie backdrop"}
          fallbackClassName={CARD_PLACEHOLDER_BG}
        />

        {previewEnabled && videoUrl ? (
          <PreviewVideo
            ref={videoRef}
            src={videoUrl}
            muted={isMuted}
            className={`absolute inset-0 w-full h-full object-cover object-center rounded-md transition-opacity duration-[1500ms] ease-in-out ${
              showPreviewVisual ? "opacity-100" : "opacity-0"
            }`}
            onReady={handlePreviewReady}
            onPlay={handlePreviewPlay}
            onTimeUpdate={handleFirstFrame}
            onEnded={handleVideoEnd}
          />
        ) : null}

        <PreviewControlsHitArea
          data-prevent-title-open
          className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3"
        >
          <PreviewPlaybackControls
            variant="card"
            isMuted={isMuted}
            isPreviewActive={isPreviewActive}
            videoEnded={videoEnded}
            hasVideo={Boolean(previewEnabled && videoUrl)}
            onToggleMute={toggleMute}
            onReplay={handleReplay}
          />
        </PreviewControlsHitArea>

        <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/60 via-black/30 to-transparent pointer-events-none">
          <div className="absolute bottom-0 w-full p-4 flex flex-col pointer-events-none">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}