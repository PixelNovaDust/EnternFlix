"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { resetDialogRestorationGuard } from "@/hooks/ui/useDialogManager";
import { usePlayback } from "@/hooks/api/usePlayback";
import { useTitle } from "@/hooks/api/useTitle";
import type { PlaybackInfo } from "@/types/playback";
import { useKeyboardShortcuts } from "@/hooks/video/useKeyboardShortcuts";
import { useSubtitles } from "@/hooks/video/useSubtitles";
import { useControlFeedback } from "@/hooks/video/useControlFeedback";
import { useControlsVisibility } from "@/hooks/video/useControlsVisibility";
import { useVideoControls } from "@/hooks/video/useVideoControls";
import { logger } from "@/lib/logger/logger";
import { getPlaybackBufferRatio } from "@/utils/videoHelpers";
import { preferredHlsStartLevelIndex } from "@/utils/playbackQualityLevel";
import { useHLSPlayer } from "@/hooks/video/useHLSPlayer";
import { useFullscreen } from "@/hooks/video/useFullscreen";
const HLSVideoPlayer = dynamic(() => import("./HLSVideoPlayer"), {
  ssr: false,
});
import VideoHeader from "./VideoHeader";
import SubtitleDisplay from "./SubtitleDisplay";
import PlaybackControls from "./PlaybackControls";
import PausedOverlay from "./PausedOverlay";
import ReportIssueDialog from "./ReportIssueDialog";
import { LoadingState, ErrorState } from "./VideoStates";
import VideoPlayerStyles from "./VideoPlayerStyles";

interface WatchPageContentProps {
  contentId: string;
  contentType: "movie" | "tv" | "scene";
  seasonId?: string | null;
  episodeId?: string | null;
}

export default function WatchPageContent({
  contentId,
  contentType,
  seasonId,
  episodeId,
}: WatchPageContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedRatio, setBufferedRatio] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);

  const { data: playbackData, isError, isLoading: isPlaybackLoading } =
    usePlayback(contentType, contentId, true, seasonId, episodeId);

  const { data: titleData } = useTitle(contentId, Boolean(contentId));

  const playbackInfo: PlaybackInfo | undefined =
    playbackData?.info ??
    (titleData?.content
      ? {
          title: titleData.content.title ?? "Untitled",
          overview: titleData.content.overview ?? "",
          casts: (titleData.content.casts ?? []).map((cast) => ({
            id: cast.id,
            name: cast.name,
          })),
        }
      : undefined);

  const { isLoading, error, showVideo, handleManifestParsed, handleError } =
    useHLSPlayer();
  const { isFullscreen, toggleFullscreen, exitFullscreen } =
    useFullscreen(containerRef);
  const {
    videoRef,
    volume,
    isMuted,
    handlePlayPause,
    handleSeek,
    handleForward,
    handleBackward,
    handleVolumeChange,
    handleVolumeUp,
    handleVolumeDown,
    toggleMute,
  } = useVideoControls();

  const { activeControl, triggerFeedback } = useControlFeedback();
  const { showControls, handleMouseMove, handleMouseLeave } =
    useControlsVisibility(isPlaying);
  const { currentSubtitle } = useSubtitles(
    playbackData?.subtitles?.tracks || [],
    playbackData?.subtitles?.defaultTrackId || null,
    currentTime,
  );

  const sourcePath = searchParams.get("from");

  const lastTapRef = useRef<number>(0);
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;

    const target = e.target as HTMLElement;
    if (
      target.closest("button") ||
      target.closest("input") ||
      target.closest("a") ||
      target.closest("[role='button']")
    ) {
      return;
    }

    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      toggleFullscreen();
    }
    lastTapRef.current = now;
  };

  useEffect(() => {
    if (playbackData?.durationSec) {
      setDuration(playbackData.durationSec);
    }
  }, [playbackData?.durationSec]);

  const syncBufferedRange = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      setBufferedRatio(getPlaybackBufferRatio(video));
    }
  }, []);

  const handleTimeUpdate = useCallback(
    (time: number) => {
      setCurrentTime(time);
      syncBufferedRange();
    },
    [syncBufferedRange],
  );

  const handleBack = () => {
    if (sourcePath) {
      const decodedPath = decodeURIComponent(sourcePath);
      const params = new URLSearchParams();
      const watchPageParams = ["id", "type", "season", "episode", "from"];
      searchParams.forEach((value, key) => {
        if (!watchPageParams.includes(key)) {
          params.set(key, value);
        }
      });
      const queryStr = params.toString();
      const backUrl = queryStr ? `${decodedPath}?${queryStr}` : decodedPath;

      resetDialogRestorationGuard();
      router.push(backUrl);
      return;
    }
    router.back();
  };

  useKeyboardShortcuts({
    isPlaying,
    volume,
    onPlayPause: handlePlayPause,
    onForward: handleForward,
    onBackward: handleBackward,
    onVolumeUp: handleVolumeUp,
    onVolumeDown: handleVolumeDown,
    onToggleFullscreen: toggleFullscreen,
    onEscape: () => {
      if (document.fullscreenElement) {
        exitFullscreen();
      } else {
        handleBack();
      }
    },
    onTriggerFeedback: triggerFeedback,
  });

  const hasPlaybackError = isError || !!error;
  const errorMessage =
    error || (isError ? "Playback is currently unavailable." : null);

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-[9999] bg-black ${isFullscreen ? "force-landscape" : ""}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseMove}
      onBlur={handleMouseLeave}
      onTouchStart={handleTouchStart}
      role="application"
      aria-label="Video playback"
    >
      <VideoPlayerStyles />

      {}
      {(isPlaybackLoading || isLoading || isBuffering) &&
        !hasPlaybackError && <LoadingState />}

      {}
      {hasPlaybackError && errorMessage && (
        <ErrorState
          error={errorMessage}
          onBack={handleBack}
          showBackButton={false}
        />
      )}

      {}
      {!hasPlaybackError && !isLoading && !isPlaying && playbackInfo && (
        <PausedOverlay info={playbackInfo} onPlay={handlePlayPause} />
      )}

      {}
      <VideoHeader
        showControls={showControls && !isLoading}
        forceVisible={hasPlaybackError}
        isFullscreen={isFullscreen}
        onBack={handleBack}
        onReport={() => setIsReportDialogOpen(true)}
      />

      {}
      {!hasPlaybackError && playbackData?.streaming && (
        <HLSVideoPlayer
          ref={videoRef}
          masterPlaylistUrl={playbackData.streaming.masterPlaylist}
          startLevelIndex={preferredHlsStartLevelIndex(
            playbackData.video?.qualities,
            playbackData.video?.defaultQuality,
          )}
          showVideo={showVideo}
          onManifestParsed={handleManifestParsed}
          onError={handleError}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onBufferProgress={syncBufferedRange}
          onBufferingChange={setIsBuffering}
          onDurationChange={setDuration}
          onVideoClick={handlePlayPause}
        />
      )}

      {}
      {!hasPlaybackError && <SubtitleDisplay subtitle={currentSubtitle} />}

      {}
      {!hasPlaybackError && !isLoading && (
        <PlaybackControls
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          isMuted={isMuted}
          isFullscreen={isFullscreen}
          showControls={showControls}
          activeControl={activeControl}
          title={playbackInfo?.title}
          bufferedPercent={bufferedRatio * 100}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
          onForward={handleForward}
          onBackward={handleBackward}
          onVolumeChange={handleVolumeChange}
          onToggleMute={toggleMute}
          onToggleFullscreen={toggleFullscreen}
          onTriggerFeedback={triggerFeedback}
        />
      )}

      <ReportIssueDialog
        isOpen={isReportDialogOpen}
        onClose={() => setIsReportDialogOpen(false)}
        onSubmit={(issueType) => {
          logger.info("Playback issue submitted", {
            issueType,
            contentId,
            contentType,
          });
          setIsReportDialogOpen(false);
        }}
        isFullscreen={isFullscreen}
      />
    </div>
  );
}
