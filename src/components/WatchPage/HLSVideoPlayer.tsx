import { useEffect, useRef, forwardRef } from "react";
import { createWatchHlsConfig } from "@/lib/video/hlsClientConfig";
import { constructVideoUrl, isHlsMediaPath } from "@/utils/videoHelpers";
import { handleWatchHlsFatalError } from "@/utils/hlsErrorHandling";
import { hlsStreamUnavailableMessage } from "@/utils/videoPlayback";

interface HLSVideoPlayerProps {
  masterPlaylistUrl: string;
  showVideo: boolean;
  startLevelIndex?: number;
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

type HlsInstance = import("hls.js").default;

const HLSVideoPlayer = forwardRef<HTMLVideoElement, HLSVideoPlayerProps>(
  (
    {
      masterPlaylistUrl,
      showVideo,
      startLevelIndex,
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
      const videoUrl = constructVideoUrl(masterPlaylistUrl);
      const cb = callbacksRef;
      const useHls =
        isHlsMediaPath(masterPlaylistUrl) || isHlsMediaPath(videoUrl);

      const notifyReady = () => {
        cb.current.onManifestParsed();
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
      const handlePlaying = () => setBuffering(false);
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
          hls.loadSource(videoUrl);
          hls.attachMedia(video);

          hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
            if (
              startLevelIndex !== undefined &&
              startLevelIndex >= 0 &&
              startLevelIndex < data.levels.length
            ) {
              hls.startLevel = startLevelIndex;
            }
            notifyReady();
          });

          hls.on(Hls.Events.ERROR, (_event, data) => {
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
              case Hls.ErrorTypes.NETWORK_ERROR:
                cb.current.onError(hlsStreamUnavailableMessage(data.response?.code));
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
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
        } else if (video.canPlayType("application/vnd.apple.mpegurl") !== "") {
          video.src = videoUrl;
          video.addEventListener("loadedmetadata", notifyReady, { once: true });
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
      };
    }, [masterPlaylistUrl, startLevelIndex]);

    return (
      <video
        ref={videoRef}
        className={`w-full h-full object-contain transition-opacity duration-700 ${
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