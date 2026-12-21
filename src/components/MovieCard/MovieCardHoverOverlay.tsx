"use client";

import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import PreviewVideo from "@/components/UI/PreviewVideo";
import PreviewPlaybackControls from "@/components/UI/PreviewPlaybackControls";
import PreviewControlsHitArea from "@/components/UI/PreviewControlsHitArea";
import { useCallback, useEffect, useMemo } from "react";
import { MovieCardHoverOverlayProps } from "@/types/components";
import { usePreviewHlsPlaybackWithRef } from "@/hooks/video/usePreviewHlsPlayback";
import { usePreviewVideoUrl } from "@/hooks/video/usePreviewVideoUrl";
import { usePlayback } from "@/hooks/api/usePlayback";
import { sbpTypeToPlaybackScope } from "@/constants/contentTypes";
import { IMAGE_QUALITY } from "@/constants/images";
import { useClaimPreviewSession } from "@/hooks/video/usePreviewSession";
import type { MovieCardHoverAnchor } from "@/utils/layoutHelpers";

function hoverTransformOrigin(anchor: MovieCardHoverAnchor): string {
  if (anchor === "left") return "left top";
  if (anchor === "right") return "right top";
  return "center top";
}

function hoverMotionClasses(anchor: MovieCardHoverAnchor): string {
  if (anchor === "right") {
    return [
      "md:translate-x-5 md:translate-y-0",
      "md:group-hover/item:translate-x-[var(--hover-nudge-x)] md:group-hover/item:translate-y-[5vh]",
    ].join(" ");
  }
  if (anchor === "left") {
    return [
      "md:-translate-x-5 md:translate-y-0",
      "md:group-hover/item:translate-x-[var(--hover-nudge-x)] md:group-hover/item:translate-y-[5vh]",
    ].join(" ");
  }
  return "md:translate-y-0 md:group-hover/item:translate-y-[5vh]";
}

export default function MovieCardHoverOverlay({
  backdropUrl,
  positionClass,
  hoverAnchor = "center",
  hoverNudgeX = 0,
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
  const contentId = data?.id != null ? String(data.id) : "";
  const { data: hoverPlayback } = usePlayback(
    sbpTypeToPlaybackScope(data?.contentType),
    contentId,
    previewEnabled,
    null,
    null,
    { refineLadder: false },
  );
  const videoUrl = usePreviewVideoUrl(
    data,
    previewEnabled,
    hoverPlayback?.preview?.path,
  );
  const previewClaimed = useClaimPreviewSession(
    "card",
    previewEnabled && Boolean(videoUrl),
  );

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

  const origin = useMemo(
    () => hoverTransformOrigin(hoverAnchor),
    [hoverAnchor],
  );

  const motionClasses = useMemo(
    () => hoverMotionClasses(hoverAnchor),
    [hoverAnchor],
  );

  return (
    <div
      className={`hidden md:block opacity-0 md:opacity-0 absolute top-0 transition-[transform,opacity,visibility] duration-300 ease-in-out z-10
        md:invisible md:scale-0 md:group-hover/item:visible md:group-hover/item:opacity-100
        md:group-hover/item:scale-110
        ${motionClasses}
        w-[320px] md:w-[380px] lg:w-[420px] aspect-video
        ${positionClass}`}
      style={{
        transformOrigin: origin,
        ["--hover-nudge-x" as string]: `${hoverNudgeX}px`,
      }}
    >
      <div className="relative w-full h-full rounded-md overflow-hidden">
        <button
          type="button"
          aria-label={`Open details for ${data?.title || "this title"}`}
          onClick={handleOpenTitleUnlessInteractive}
          onKeyDown={(e) =>
            handleKeyPress(e, () => handleOpenTitleUnlessInteractive(e))
          }
          className="absolute inset-0 z-10 h-full w-full cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
        />
        <RemoteImage
          className={`object-cover object-center w-full h-full rounded-md transition-opacity duration-[1500ms] ease-in-out ${
            showPreviewVisual ? "opacity-0" : "opacity-100"
          }`}
          fill
          sizes="(max-width: 768px) 320px, (max-width: 1024px) 380px, 420px"
          src={backdropUrl || null}
          alt={data?.title || "Movie backdrop"}
          quality={IMAGE_QUALITY.POSTER_CARD}
          fallbackClassName={CARD_PLACEHOLDER_BG}
        />

        {previewClaimed && previewEnabled && videoUrl ? (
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
          className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 z-30"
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