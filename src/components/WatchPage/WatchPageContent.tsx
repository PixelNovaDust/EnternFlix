"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resetDialogRestorationGuard } from "@/hooks/ui/useDialogManager";
import { usePlayback } from "@/hooks/api/usePlayback";
import { useTitle } from "@/hooks/api/useTitle";
import type { PlaybackInfo } from "@/types/playback";
import { useKeyboardShortcuts } from "@/hooks/video/useKeyboardShortcuts";
import { usePlaybackClock } from "@/hooks/video/usePlaybackClock";
import { useControlFeedback } from "@/hooks/video/useControlFeedback";
import { useControlsVisibility } from "@/hooks/video/useControlsVisibility";
import { useVideoControls } from "@/hooks/video/useVideoControls";
import { logger } from "@/lib/logger/logger";
import { logPlaybackAnalytics } from "@/lib/video/playbackAnalytics";
import {
  PLAYBACK_QUALITY_AUTO,
  type PlaybackQualitySelection,
} from "@/utils/playbackQualityLevel";
import { VIDEO_CONTROLS } from "@/constants/video";
import { getPlaybackBufferRatio } from "@/utils/videoHelpers";
import { sanitizeInternalRedirectPath } from "@/utils/contentHelpers";
import { useHLSPlayer } from "@/hooks/video/useHLSPlayer";
import { useFullscreen } from "@/hooks/video/useFullscreen";
import { useWatchLandscapeMode } from "@/hooks/video/useWatchLandscapeMode";
import { isWatchLandscapeViewport } from "@/utils/watchLandscape";
import {
  isWatchDoubleTapSeekPair,
  resolveWatchDoubleTapZone,
  watchDoubleTapSeekDelta,
  type WatchDoubleTapZone,
} from "@/utils/watchDoubleTapSeek";
import HLSVideoPlayer from "./HLSVideoPlayer";
import VideoHeader from "./VideoHeader";
import WatchSubtitleLayer from "./WatchSubtitleLayer";
import WatchTimedPlaybackControls from "./WatchTimedPlaybackControls";
import PausedOverlay from "./PausedOverlay";
import ReportIssueDialog from "./ReportIssueDialog";
import { LoadingState, ErrorState } from "./VideoStates";
import VideoPlayerStyles from "./VideoPlayerStyles";

interface WatchPageContentProps {
  contentId: string;
  contentType: "movie" | "tv" | "scene";
  seasonId?: string | null;
  episodeId?: string | null;
  initialPlaybackInfo?: PlaybackInfo;
}

export default function WatchPageContent({
  contentId,
  contentType,
  seasonId,
  episodeId,
  initialPlaybackInfo,
}: WatchPageContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const playbackClock = usePlaybackClock();
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [qualitySelection, setQualitySelection] =
    useState<PlaybackQualitySelection>(PLAYBACK_QUALITY_AUTO);
  const [subtitleTrackId, setSubtitleTrackId] = useState<string | null>(null);
  const [audioTrackId, setAudioTrackId] = useState<string | null>(null);

  const [sessionStartedAtMs] = useState(() => performance.now());
  const analyticsContext = useMemo(
    () => ({ contentId, contentType }),
    [contentId, contentType],
  );

  const {
    data: playbackData,
    isError,
    isLoading: isManifestLoading,
    isRefining,
    isFetching: isManifestFetching,
    refetch: refetchPlayback,
  } = usePlayback(contentType, contentId, true, seasonId, episodeId);

  const needsClientTitle = Boolean(contentId) && !initialPlaybackInfo;
  const { data: titleData } = useTitle(contentId, needsClientTitle);

  const playbackInfo: PlaybackInfo | undefined =
    playbackData?.info ??
    initialPlaybackInfo ??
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

  const {
    isLoading,
    error,
    showVideo,
    handleManifestParsed,
    handleError,
    resetPlayerState,
  } = useHLSPlayer();
  const { isFullscreen, toggleFullscreen, exitFullscreen } =
    useFullscreen(containerRef);
  const watchLandscapeMode = useWatchLandscapeMode();
  const {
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
  } = useVideoControls();

  const { activeControl, triggerFeedback } = useControlFeedback();
  const {
    showControls,
    revealControls,
    handleMouseMove,
    handleMouseLeave,
    handleControlsPointerEnter,
    handleControlsPointerLeave,
  } = useControlsVisibility(isPlaying);
  const watchTargetKey = `${contentType}|${contentId}|${seasonId ?? ""}|${episodeId ?? ""}`;

  useEffect(() => {
    setQualitySelection(PLAYBACK_QUALITY_AUTO);
  }, [watchTargetKey]);

  useEffect(() => {
    const subtitles = playbackData?.subtitles;
    if (!subtitles) {
      setSubtitleTrackId(null);
      return;
    }
    setSubtitleTrackId(subtitles.defaultTrackId ?? null);
  }, [watchTargetKey, playbackData?.subtitles]);

  useEffect(() => {
    const tracks = playbackData?.audio?.tracks ?? [];
    if (tracks.length === 0) {
      setAudioTrackId(null);
      return;
    }
    const preferred =
      tracks.find((t) => t.isDefault)?.id ?? tracks[0]?.id ?? null;
    setAudioTrackId(preferred);
  }, [watchTargetKey, playbackData?.audio?.tracks]);

  const sourcePath = searchParams.get("from");

  const isWatchControlTarget = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(
      target.closest(
        "button, input, a, [role='button'], [data-progress-track], [data-watch-settings], [data-watch-audio-subtitles]",
      ),
    );
  };

  const prefersTouchPlayback = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  }, []);

  const suppressVideoClickUntilRef = useRef(0);

  const handleVideoClick = useCallback(() => {
    if (Date.now() < suppressVideoClickUntilRef.current) return;
    revealControls();
    if (prefersTouchPlayback() && isPlaying) {
      return;
    }
    handlePlayPause();
  }, [revealControls, prefersTouchPlayback, isPlaying, handlePlayPause]);

  const lastTouchTapRef = useRef<{
    at: number;
    zone: WatchDoubleTapZone;
  }>({ at: 0, zone: "center" });

  const isDoubleTapSeekDevice = useCallback(() => {
    return isWatchLandscapeViewport() || prefersTouchPlayback();
  }, [prefersTouchPlayback]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isWatchControlTarget(e.target)) return;

    revealControls();

    if (!isDoubleTapSeekDevice()) return;

    const touch = e.touches[0];
    const root = containerRef.current;
    if (!touch || !root) return;

    const rect = root.getBoundingClientRect();
    const relativeX = touch.clientX - rect.left;
    const zone = resolveWatchDoubleTapZone(relativeX, rect.width);
    // eslint-disable-next-line react-hooks/purity -- event handler timestamp, not render computation
    const now = Date.now();
    const last = lastTouchTapRef.current;

    if (isWatchDoubleTapSeekPair(last.at, last.zone, now, zone)) {
      const delta = watchDoubleTapSeekDelta(zone);
      if (delta !== null) {
        handleSeekBySecondsWithClock(delta);
        triggerFeedback(delta < 0 ? "backward" : "forward");
        suppressVideoClickUntilRef.current =
          now + VIDEO_CONTROLS.DOUBLE_TAP_MAX_INTERVAL_MS + 100;
        lastTouchTapRef.current = { at: 0, zone: "center" };
        return;
      }
    }

    lastTouchTapRef.current = { at: now, zone };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    if (isWatchControlTarget(e.target)) return;
    revealControls();
  };

  useEffect(() => {
    logPlaybackAnalytics("session_start", analyticsContext, {
      startedAtMs: Math.round(sessionStartedAtMs),
    });
  }, [analyticsContext, sessionStartedAtMs]);

  const watchTargetInitializedRef = useRef<string | null>(null);

  useEffect(() => {
    if (watchTargetInitializedRef.current === watchTargetKey) return;
    watchTargetInitializedRef.current = watchTargetKey;
    resetPlayerState();
    playbackClock.reset();
    setIsPlaying(false);
    setIsBuffering(false);
  }, [watchTargetKey, resetPlayerState, playbackClock]);

  useEffect(() => {
    setQualitySelection(PLAYBACK_QUALITY_AUTO);
  }, [contentId, contentType]);

  const refineSkippedLoggedRef = useRef(false);
  useEffect(() => {
    refineSkippedLoggedRef.current = false;
  }, [contentId, contentType]);

  useEffect(() => {
    if (!playbackData?.streaming.ladderValidated) return;
    if (refineSkippedLoggedRef.current) return;
    refineSkippedLoggedRef.current = true;
    logPlaybackAnalytics("refine_skipped", analyticsContext, {
      reason: "ladderValidated",
    });
  }, [playbackData?.streaming.ladderValidated, analyticsContext]);

  const refineStartedAtRef = useRef<number | null>(null);
  useEffect(() => {
    if (playbackData?.streaming.ladderValidated) return;
    if (isRefining) {
      if (refineStartedAtRef.current === null) {
        refineStartedAtRef.current = performance.now();
        logPlaybackAnalytics("refine_start", analyticsContext);
      }
      return;
    }
    if (refineStartedAtRef.current !== null) {
      logPlaybackAnalytics("refine_complete", analyticsContext, {
        durationMs: Math.round(
          performance.now() - refineStartedAtRef.current,
        ),
      });
      refineStartedAtRef.current = null;
    }
  }, [isRefining, analyticsContext, playbackData?.streaming.ladderValidated]);

  useEffect(() => {
    if (playbackData?.durationSec) {
      playbackClock.setDuration(playbackData.durationSec);
    }
  }, [playbackData?.durationSec, playbackClock]);

  const handleBufferingChange = useCallback(
    (buffering: boolean) => {
      setIsBuffering(buffering);
      if (buffering) {
        logPlaybackAnalytics("rebuffer_start", analyticsContext, {
          currentTime: videoRef.current?.currentTime ?? 0,
        });
      }
    },
    [analyticsContext, videoRef],
  );

  const syncBufferedRange = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      playbackClock.setBufferedRatio(getPlaybackBufferRatio(video));
    }
  }, [playbackClock, videoRef]);

  const handleTimeUpdate = useCallback(
    (time: number) => {
      playbackClock.setCurrentTime(time);
      syncBufferedRange();
    },
    [playbackClock, syncBufferedRange],
  );

  const handleDurationChange = useCallback(
    (nextDuration: number) => {
      playbackClock.setDuration(nextDuration, { immediate: true });
    },
    [playbackClock],
  );

  const handleSeekWithClock = useCallback(
    (time: number) => {
      handleSeek(time);
      playbackClock.setCurrentTime(time, { immediate: true });
      syncBufferedRange();
    },
    [handleSeek, playbackClock, syncBufferedRange],
  );

  const handleSeekBySecondsWithClock = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      const next =
        video && Number.isFinite(video.currentTime)
          ? video.currentTime + seconds
          : seconds;
      handleSeekBySeconds(seconds);
      playbackClock.setCurrentTime(next, { immediate: true });
      syncBufferedRange();
    },
    [handleSeekBySeconds, playbackClock, syncBufferedRange, videoRef],
  );

  const handleBack = () => {
    const safeSource = sanitizeInternalRedirectPath(sourcePath);
    if (safeSource) {
      const targetUrl = new URL(safeSource, "http://local.invalid");
      const params = new URLSearchParams(targetUrl.search);
      const watchPageParams = ["id", "type", "season", "episode", "from"];
      searchParams.forEach((value, key) => {
        if (!watchPageParams.includes(key)) {
          params.set(key, value);
        }
      });
      const queryStr = params.toString();
      const backUrl = queryStr
        ? `${targetUrl.pathname}?${queryStr}`
        : targetUrl.pathname;

      resetDialogRestorationGuard();
      router.push(backUrl);
      return;
    }
    resetDialogRestorationGuard();
    router.push("/browse");
  };

  const handleRetryPlayback = () => {
    resetPlayerState();
    void refetchPlayback();
  };

  useKeyboardShortcuts({
    isPlaying,
    volume,
    onPlayPause: handlePlayPause,
    onForward: handleForward,
    onBackward: handleBackward,
    onVolumeUp: handleVolumeUp,
    onVolumeDown: handleVolumeDown,
    onToggleMute: toggleMute,
    onToggleFullscreen: toggleFullscreen,
    onEscape: () => {
      if (isReportDialogOpen) {
        setIsReportDialogOpen(false);
        return;
      }
      if (document.fullscreenElement) {
        exitFullscreen();
      } else {
        handleBack();
      }
    },
    onTriggerFeedback: triggerFeedback,
  });

  const manifestStillTrying = isManifestLoading || isManifestFetching;
  const showPlaybackLoading =
    (!playbackData && manifestStillTrying) || (isLoading && !showVideo);
  const hasPlaybackError =
    (!!error || (isError && !manifestStillTrying));
  const errorMessage =
    error ||
    (isError && !manifestStillTrying
      ? "Playback is currently unavailable."
      : null);

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-[9999] bg-black ${watchLandscapeMode ? "force-landscape" : ""}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseMove}
      onBlur={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onPointerUp={handlePointerUp}
      role="application"
      aria-label="Video playback"
    >
      <VideoPlayerStyles />

      {showPlaybackLoading && !hasPlaybackError && <LoadingState />}

      {!hasPlaybackError && isBuffering && showVideo && !showPlaybackLoading && (
        <div className="pointer-events-none">
          <LoadingState />
        </div>
      )}

      {hasPlaybackError && errorMessage && (
        <ErrorState
          error={errorMessage}
          onBack={handleBack}
          onRetry={handleRetryPlayback}
          showBackButton={true}
        />
      )}

      {!hasPlaybackError && !isLoading && !isPlaying && playbackInfo && (
        <PausedOverlay info={playbackInfo} onPlay={handlePlayPause} />
      )}

      <VideoHeader
        showControls={showControls && !isLoading}
        forceVisible={hasPlaybackError}
        onBack={handleBack}
        onReport={() => setIsReportDialogOpen(true)}
      />

      {!hasPlaybackError && playbackData?.streaming && (
        <HLSVideoPlayer
          ref={videoRef}
          masterPlaylistUrl={playbackData.streaming.masterPlaylist}
          playbackSourceUrl={
            playbackData.streaming.playbackSourceUrl ??
            playbackData.streaming.masterPlaylist
          }
          selectedQualityName={qualitySelection}
          audioTracks={playbackData.audio?.tracks}
          audioTrackId={audioTrackId}
          analyticsContext={analyticsContext}
          sessionStartedAtMs={sessionStartedAtMs}
          showVideo={showVideo}
          onManifestParsed={handleManifestParsed}
          onError={handleError}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onBufferProgress={syncBufferedRange}
          onBufferingChange={handleBufferingChange}
          onDurationChange={handleDurationChange}
          onVideoClick={handleVideoClick}
        />
      )}

      {!hasPlaybackError && (
        <WatchSubtitleLayer
          clock={playbackClock}
          tracks={playbackData?.subtitles?.tracks ?? []}
          selectedTrackId={subtitleTrackId}
        />
      )}

      {!hasPlaybackError && !isLoading && (
        <WatchTimedPlaybackControls
          clock={playbackClock}
          isPlaying={isPlaying}
          volume={volume}
          isMuted={isMuted}
          isFullscreen={isFullscreen}
          showControls={showControls}
          activeControl={activeControl}
          title={playbackInfo?.title}
          seekSprite={playbackData?.seekSprite}
          videoQualities={playbackData?.video?.qualities}
          qualitySelection={qualitySelection}
          onQualityChange={setQualitySelection}
          subtitleTracks={playbackData?.subtitles?.tracks}
          languageSelection={subtitleTrackId}
          onLanguageChange={setSubtitleTrackId}
          defaultLanguageLabel={
            playbackData?.defaultLanguage ??
            playbackData?.audio?.defaultLanguage
          }
          audioTracks={playbackData?.audio?.tracks}
          audioTrackId={audioTrackId}
          onAudioTrackChange={setAudioTrackId}
          onPlayPause={handlePlayPause}
          onSeek={handleSeekWithClock}
          onForward={handleForward}
          onBackward={handleBackward}
          onVolumeChange={handleVolumeChange}
          onToggleMute={toggleMute}
          onToggleFullscreen={toggleFullscreen}
          onTriggerFeedback={triggerFeedback}
          onPointerEnterControls={handleControlsPointerEnter}
          onPointerLeaveControls={handleControlsPointerLeave}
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
        isFullscreen={isFullscreen || watchLandscapeMode}
      />
    </div>
  );
}
