import { useEffect, useRef, forwardRef } from "react";
import { createWatchHlsConfig } from "@/lib/video/hlsClientConfig";
import { storeBandwidthEstimate } from "@/lib/video/abrSession";
import {
  isHlsMediaPath,
  resolvePlaybackLoadUrl,
} from "@/utils/videoHelpers";
import { handleWatchHlsFatalError } from "@/utils/hlsErrorHandling";
import { logPlaybackAnalytics } from "@/lib/video/playbackAnalytics";
import {
  manifestLevelCapIndex,
  matchQualityNameToLevelIndex,
  PLAYBACK_QUALITY_AUTO,
  parseQualityNameToHeight,
  type PlaybackQualitySelection,
} from "@/utils/playbackQualityLevel";
import { hlsStreamUnavailableMessage } from "@/utils/videoPlayback";
import { HLS_ERROR_DETAILS, HLS_ERROR_TYPES } from "@/lib/video/hlsConstants";
import type { Events } from "hls.js";

interface HLSVideoPlayerProps {
  masterPlaylistUrl: string;
  playbackSourceUrl?: string;
  showVideo: boolean;
  maxAdaptiveQualityName?: string;
  selectedQualityName?: PlaybackQualitySelection;
  analyticsContext?: { contentId: string; contentType: string };
  sessionStartedAtMs?: number;
  onManifestParsed: () => void;
  onError: (error: string) => void;
  onPlay: () => void;
  onPause: () => void;
  onTimeUpdate: (time: number) => void;
  onBufferProgress?: () => void;
  onBufferingChange?: (buffering: boolean) => void;
  onDurationChange: (duration: number) => void;
  onVideoClick: () => void;
}

type HlsStatic = typeof import("hls.js").default;
type HlsInstance = InstanceType<HlsStatic>;

type VideoWithNativeHlsCap = HTMLVideoElement & {
  preferredMaximumResolution?: { width: number; height: number };
};

function applyNativeHlsQualityCap(
  video: HTMLVideoElement,
  maxAdaptiveQualityName?: string,
): void {
  const height = parseQualityNameToHeight(maxAdaptiveQualityName);
  if (!height) return;
  const width = Math.round((height * 16) / 9);
  (video as VideoWithNativeHlsCap).preferredMaximumResolution = {
    width,
    height,
  };
}

const HLSVideoPlayer = forwardRef<HTMLVideoElement, HLSVideoPlayerProps>(
  (
    {
      masterPlaylistUrl,
      playbackSourceUrl,
      showVideo,
      maxAdaptiveQualityName,
      selectedQualityName = PLAYBACK_QUALITY_AUTO,
      analyticsContext,
      sessionStartedAtMs,
      onManifestParsed,
      onError,
      onPlay,
      onPause,
      onTimeUpdate,
      onBufferProgress,
      onBufferingChange,
      onDurationChange,
      onVideoClick,
    },
    ref,
  ) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<HlsInstance | null>(null);
    const loadedSourceRef = useRef<string | null>(null);
    const playbackSourceRef = useRef(playbackSourceUrl);
    playbackSourceRef.current = playbackSourceUrl;
    const selectedQualityRef = useRef(selectedQualityName);
    selectedQualityRef.current = selectedQualityName;
    const analyticsRef = useRef(analyticsContext);
    analyticsRef.current = analyticsContext;
    const sessionStartRef = useRef(sessionStartedAtMs);
    sessionStartRef.current = sessionStartedAtMs;
    const ttffLoggedRef = useRef(false);

    const applyManualQuality = (hls: HlsInstance) => {
      const choice = selectedQualityRef.current ?? PLAYBACK_QUALITY_AUTO;
      if (!choice || choice === PLAYBACK_QUALITY_AUTO) {
        hls.currentLevel = -1;
        return;
      }
      const idx = matchQualityNameToLevelIndex(hls.levels, choice);
      if (idx !== undefined) {
        hls.currentLevel = idx;
      }
    };

    const callbacksRef = useRef({
      onManifestParsed,
      onError,
      onPlay,
      onPause,
      onTimeUpdate,
      onBufferProgress,
      onBufferingChange,
      onDurationChange,
    });
    useEffect(() => {
      callbacksRef.current = {
        onManifestParsed,
        onError,
        onPlay,
        onPause,
        onTimeUpdate,
        onBufferProgress,
        onBufferingChange,
        onDurationChange,
      };
    });

    useEffect(() => {
      if (ref && videoRef.current) {
        if (typeof ref === "function") {
          ref(videoRef.current);
        } else {
          ref.current = videoRef.current;
        }
      }
    }, [ref]);

    useEffect(() => {
      if (!videoRef.current) return;

      const video = videoRef.current;
      const videoUrl = resolvePlaybackLoadUrl(
        masterPlaylistUrl,
        playbackSourceRef.current,
      );
      loadedSourceRef.current = videoUrl;
      const cb = callbacksRef;
      const useHls =
        isHlsMediaPath(masterPlaylistUrl) ||
        isHlsMediaPath(playbackSourceRef.current ?? "") ||
        isHlsMediaPath(videoUrl) ||
        videoUrl.includes("/api/media/hls-master");

      const notifyReady = () => {
        cb.current.onManifestParsed();
      };

      ttffLoggedRef.current = false;
      const logTimeToFirstFrameOnce = () => {
        if (ttffLoggedRef.current) return;
        ttffLoggedRef.current = true;
        const ctx = analyticsRef.current;
        const start = sessionStartRef.current;
        if (!ctx || start === undefined) return;
        logPlaybackAnalytics("time_to_first_frame", ctx, {
          ms: Math.round(performance.now() - start),
        });
      };

      const handleTimeUpdate = () => cb.current.onTimeUpdate(video.currentTime);
      const handleDurationChange = () =>
        cb.current.onDurationChange(video.duration);
      const handleBufferProgress = () =>
        cb.current.onBufferProgress?.();
      const handlePlay = () => cb.current.onPlay();
      const handlePause = () => cb.current.onPause();
      const setBuffering = (value: boolean) =>
        cb.current.onBufferingChange?.(value);
      const handleWaiting = () => setBuffering(true);
      const handlePlaying = () => {
        logTimeToFirstFrameOnce();
        setBuffering(false);
      };
      const handleSeeking = () => setBuffering(true);
      const handleSeeked = () => setBuffering(false);
      const handleVideoError = () => {
        cb.current.onError("Failed to load video");
      };

      video.addEventListener("timeupdate", handleTimeUpdate);
      video.addEventListener("progress", handleBufferProgress);
      video.addEventListener("durationchange", handleDurationChange);
      video.addEventListener("play", handlePlay);
      video.addEventListener("pause", handlePause);
      video.addEventListener("waiting", handleWaiting);
      video.addEventListener("playing", handlePlaying);
      video.addEventListener("seeking", handleSeeking);
      video.addEventListener("seeked", handleSeeked);

      let cancelled = false;

      const cleanupListeners = () => {
        video.removeEventListener("timeupdate", handleTimeUpdate);
        video.removeEventListener("progress", handleBufferProgress);
        video.removeEventListener("durationchange", handleDurationChange);
        video.removeEventListener("play", handlePlay);
        video.removeEventListener("pause", handlePause);
        video.removeEventListener("waiting", handleWaiting);
        video.removeEventListener("playing", handlePlaying);
        video.removeEventListener("seeking", handleSeeking);
        video.removeEventListener("seeked", handleSeeked);
        video.removeEventListener("error", handleVideoError);
        setBuffering(false);
      };

      const bindHlsHandlers = (hls: HlsInstance, Hls: HlsStatic) => {
        hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
          const capIndex = manifestLevelCapIndex(
            data.levels,
            maxAdaptiveQualityName,
          );
          if (capIndex !== undefined && data.levels.length > 0) {
            hls.autoLevelCapping = capIndex;
          }
          applyManualQuality(hls);
          const ctx = analyticsRef.current;
          if (ctx) {
            const start = sessionStartRef.current;
            logPlaybackAnalytics("manifest_ready", ctx, {
              levels: data.levels.length,
            });
          }
          notifyReady();
        });

        hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
          const ctx = analyticsRef.current;
          if (!ctx) return;
          const level = hls.levels[data.level];
          logPlaybackAnalytics("level_switched", ctx, {
            levelIndex: data.level,
            height: level?.height,
            bitrate: level?.bitrate,
            auto: selectedQualityRef.current === PLAYBACK_QUALITY_AUTO,
          });
        });

        hls.on(Hls.Events.FRAG_LOADED, () => {
          const estimate = hls.bandwidthEstimate;
          if (estimate) storeBandwidthEstimate(estimate);
        });

        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (
            !data.fatal &&
            data.details === HLS_ERROR_DETAILS.LEVEL_LOAD_ERROR &&
            typeof data.level === "number" &&
            hls.levels.length > 1
          ) {
            hls.removeLevel(data.level);
            return;
          }

          if (!data.fatal) return;

          const fatalOutcome = handleWatchHlsFatalError(
            hls,
            data,
            cb.current.onError,
          );
          if (fatalOutcome === "destroyed") {
            hlsRef.current = null;
            return;
          }
          if (fatalOutcome === "recovered") {
            return;
          }

          switch (data.type) {
            case HLS_ERROR_TYPES.NETWORK_ERROR:
              cb.current.onError(hlsStreamUnavailableMessage(data.response?.code));
              hls.startLoad();
              break;
            case HLS_ERROR_TYPES.MEDIA_ERROR:
              cb.current.onError("Media error - trying to recover");
              hls.recoverMediaError();
              break;
            default:
              cb.current.onError("Fatal error - cannot play video");
              hls.destroy();
              hlsRef.current = null;
              break;
          }
        });
      };

      if (!useHls) {
        video.src = videoUrl;
        video.addEventListener("loadedmetadata", notifyReady, { once: true });
        video.addEventListener("error", handleVideoError);

        return () => {
          cancelled = true;
          cleanupListeners();
          video.pause();
          video.removeAttribute("src");
          video.load();
        };
      }

      const setupHls = async () => {
        const Hls = (await import("hls.js")).default;
        if (cancelled) return;

        if (Hls.isSupported()) {
          const hls = new Hls(createWatchHlsConfig());
          hlsRef.current = hls;
          bindHlsHandlers(hls, Hls);
          hls.loadSource(videoUrl);
          hls.attachMedia(video);
        } else if (video.canPlayType("application/vnd.apple.mpegurl") !== "") {
          applyNativeHlsQualityCap(video, maxAdaptiveQualityName);
          video.src = videoUrl;
          video.addEventListener("loadedmetadata", notifyReady, { once: true });
          video.addEventListener("error", handleVideoError);
        } else {
          cb.current.onError("HLS is not supported in this browser");
        }
      };

      void setupHls();

      return () => {
        cancelled = true;
        cleanupListeners();

        if (hlsRef.current) {
          hlsRef.current.destroy();
          hlsRef.current = null;
        }
        loadedSourceRef.current = null;
      };
    }, [masterPlaylistUrl, maxAdaptiveQualityName]);

    useEffect(() => {
      const hls = hlsRef.current;
      const video = videoRef.current;
      if (!hls?.levels.length || !video) return;

      const wasPlaying = !video.paused;
      applyManualQuality(hls);

      if (!wasPlaying) return;

      let cancelled = false;
      const levelSwitched =
        "hlsLevelSwitched" as (typeof Events)["LEVEL_SWITCHED"];

      const resumeIfPaused = () => {
        if (cancelled || !video.paused) return;
        void video.play().catch(() => {
          /* blocked by browser policy or user gesture */
        });
      };

      const onLevelSwitched = () => {
        resumeIfPaused();
      };

      const onCanPlay = () => {
        resumeIfPaused();
      };

      const resumeTimer = window.setTimeout(resumeIfPaused, 50);

      hls.on(levelSwitched, onLevelSwitched);
      video.addEventListener("canplay", onCanPlay);

      return () => {
        cancelled = true;
        window.clearTimeout(resumeTimer);
        hls.off(levelSwitched, onLevelSwitched);
        video.removeEventListener("canplay", onCanPlay);
      };
    }, [selectedQualityName]);

    useEffect(() => {
      const hls = hlsRef.current;
      const video = videoRef.current;
      if (!hls || !video) return;

      const nextUrl = resolvePlaybackLoadUrl(
        masterPlaylistUrl,
        playbackSourceUrl,
      );
      if (!nextUrl || nextUrl === loadedSourceRef.current) return;

      const resumeTime = video.currentTime;
      const wasPlaying = !video.paused;
      loadedSourceRef.current = nextUrl;

      void (async () => {
        const Hls = (await import("hls.js")).default;
        hls.loadSource(nextUrl);
        const onParsed = () => {
          if (Number.isFinite(resumeTime) && resumeTime > 0) {
            video.currentTime = resumeTime;
          }
          if (wasPlaying) {
            void video.play();
          }
          hls.off(Hls.Events.MANIFEST_PARSED, onParsed);
        };
        hls.on(Hls.Events.MANIFEST_PARSED, onParsed);
      })();
    }, [playbackSourceUrl, masterPlaylistUrl]);

    return (
      <video
        ref={videoRef}
        className={`w-full h-full object-contain transition-opacity duration-200 ${
          showVideo ? "opacity-100" : "opacity-0"
        }`}
        playsInline
        onClick={onVideoClick}
        aria-label="Video player"
      />
    );
  },
);

HLSVideoPlayer.displayName = "HLSVideoPlayer";

export default HLSVideoPlayer;