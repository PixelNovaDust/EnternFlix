import { useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { formatTime } from "@/utils/videoHelpers";
import ControlButton from "./ControlButton";
import VolumeControl from "./VolumeControl";
import PlayPauseIcon from "./icons/PlayPauseIcon";
import { BackwardIcon, ForwardIcon } from "./icons/SeekIcons";
import FullscreenIcon from "./icons/FullscreenIcon";
import type {
  PlaybackSeekSprite,
  SubtitleTrack,
  VideoQuality,
} from "@/types/playback";
import { useSeekSprite } from "@/hooks/video/useSeekSprite";
import {
  WatchSettingsHoverZone,
  useWatchMenuDismiss,
  useWatchSettingsDismiss,
  type WatchSettingsNavDirection,
  type WatchSettingsView,
} from "./WatchSettingsMenu";
import { WatchAudioSubtitleHoverZone } from "./WatchAudioSubtitleHoverZone";
import type { PlaybackAudioTrack } from "@/types/playback";
import type { PlaybackQualitySelection } from "@/utils/playbackQualityLevel";

interface PlaybackControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isFullscreen: boolean;
  showControls: boolean;
  activeControl: string | null;
  title?: string;
  bufferedPercent?: number;
  seekSprite?: PlaybackSeekSprite;
  videoQualities?: VideoQuality[];
  qualitySelection?: PlaybackQualitySelection;
  onQualityChange?: (value: PlaybackQualitySelection) => void;
  subtitleTracks?: SubtitleTrack[];
  languageSelection?: string | null;
  onLanguageChange?: (trackId: string | null) => void;
  defaultLanguageLabel?: string;
  audioTracks?: PlaybackAudioTrack[];
  audioTrackId?: string | null;
  onAudioTrackChange?: (trackId: string) => void;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onForward: () => void;
  onBackward: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onTriggerFeedback: (control: string) => void;
  onPointerEnterControls?: () => void;
  onPointerLeaveControls?: () => void;
}

export default function PlaybackControls({
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  isFullscreen,
  showControls,
  activeControl,
  title,
  bufferedPercent = 0,
  seekSprite,
  videoQualities = [],
  qualitySelection,
  onQualityChange,
  subtitleTracks = [],
  languageSelection = null,
  onLanguageChange,
  defaultLanguageLabel,
  audioTracks = [],
  audioTrackId = null,
  onAudioTrackChange,
  onPlayPause,
  onSeek,
  onForward,
  onBackward,
  onVolumeChange,
  onToggleMute,
  onToggleFullscreen,
  onTriggerFeedback,
  onPointerEnterControls,
  onPointerLeaveControls,
}: PlaybackControlsProps) {
  const [hoverProgress, setHoverProgress] = useState<{
    leftPercent: number;
    time: number;
    visible: boolean;
  }>({ leftPercent: 0, time: 0, visible: false });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<WatchSettingsView>("root");
  const [settingsNavDirection, setSettingsNavDirection] =
    useState<WatchSettingsNavDirection>("forward");
  const [audioSubOpen, setAudioSubOpen] = useState(false);
  const settingsHoverRef = useRef<HTMLDivElement>(null);
  const audioSubHoverRef = useRef<HTMLDivElement>(null);
  const settingsMenuId = useId();
  const audioSubMenuId = useId();

  const navigateSettings = (next: WatchSettingsView) => {
    setSettingsNavDirection(next === "root" ? "back" : "forward");
    setSettingsView(next);
  };

  useWatchSettingsDismiss(
    settingsOpen,
    settingsView,
    settingsHoverRef,
    setSettingsOpen,
    navigateSettings,
  );
  useWatchMenuDismiss(audioSubOpen, audioSubHoverRef, setAudioSubOpen);

  const closeSettings = () => {
    setSettingsOpen(false);
    setSettingsView("root");
    setSettingsNavDirection("forward");
  };
  const closeAudioSub = () => setAudioSubOpen(false);

  const currentProgress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const loadedProgress = Math.max(
    currentProgress,
    Math.min(100, bufferedPercent),
  );
  const ariaValueMax = duration > 0 ? Math.floor(duration) : 0;
  const ariaValueNow = Math.floor(currentTime);

  const spritePreview = useSeekSprite(
    seekSprite,
    hoverProgress.time,
    hoverProgress.visible,
  );

  const handleProgressKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (duration <= 0) return;

    const seekStepSeconds = 10;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      onSeek(Math.min(currentTime + seekStepSeconds, duration));
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      onSeek(Math.max(currentTime - seekStepSeconds, 0));
    }

    if (event.key === "Home") {
      event.preventDefault();
      onSeek(0);
    }

    if (event.key === "End") {
      event.preventDefault();
      onSeek(duration);
    }
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- hover visibility wrapper around interactive player controls
    <div
      className={`absolute bottom-0 left-0 right-0 z-20 transition-opacity duration-300 ${
        showControls ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onMouseEnter={onPointerEnterControls}
      onMouseLeave={onPointerLeaveControls}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent"
      />
      <div
        className="relative p-2 sm:p-4 md:p-6 lg:p-8"
      >
      <div className="relative mb-2 sm:mb-4">
      <div className="flex items-center gap-2 sm:gap-3">
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- keyboard seeking lives on the inner [data-progress-track] slider */}
        <div
          className="relative flex-1 py-2.5 -my-2.5 cursor-pointer group"
          data-progress-hit-area
          onClick={(e) => {
            if (duration <= 0) return;
            const track = e.currentTarget.querySelector("[data-progress-track]");
            if (!track) return;
            const rect = track.getBoundingClientRect();
            if (rect.width <= 0) return;
            const pos = Math.max(
              0,
              Math.min(1, (e.clientX - rect.left) / rect.width),
            );
            onSeek(pos * duration);
          }}
          onMouseMove={(e) => {
            if (duration <= 0) return;
            const track = e.currentTarget.querySelector("[data-progress-track]");
            if (!track) return;
            const rect = track.getBoundingClientRect();
            const rawPos = (e.clientX - rect.left) / rect.width;
            const clampedPos = Math.max(0, Math.min(1, rawPos));
            setHoverProgress({
              leftPercent: clampedPos * 100,
              time: clampedPos * duration,
              visible: true,
            });
          }}
          onMouseLeave={() => {
            setHoverProgress((prev) => ({ ...prev, visible: false }));
          }}
        >
          {hoverProgress.visible && duration > 0 && (
            <div
              role="tooltip"
              className="absolute bottom-full left-0 right-0 pointer-events-none select-none z-30 h-0"
              aria-hidden
            >
              <div
                className="absolute bottom-2 -translate-x-1/2"
                style={{ left: `${hoverProgress.leftPercent}%` }}
              >
                <div className="flex flex-col items-center gap-1">
                  {spritePreview && (
                    <div
                      className="rounded overflow-hidden border border-white/20 shadow-lg bg-black"
                      style={{
                        width: spritePreview.width,
                        height: spritePreview.height,
                        backgroundImage: `url(${spritePreview.imageUrl})`,
                        backgroundPosition: spritePreview.backgroundPosition,
                        backgroundSize: spritePreview.backgroundSize,
                        backgroundRepeat: "no-repeat",
                      }}
                    />
                  )}
                  <div className="relative bg-zinc-200 text-zinc-900 text-xs font-semibold rounded px-2 py-0.5 whitespace-nowrap shadow-md">
                    {formatTime(hoverProgress.time)}
                    <span className="absolute w-2 h-2 bg-zinc-200 rotate-45 top-full left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div
            data-progress-track
            role="slider"
            tabIndex={0}
            aria-label="Playback progress"
            aria-valuemin={0}
            aria-valuemax={ariaValueMax}
            aria-valuenow={ariaValueNow}
            aria-valuetext={`${formatTime(currentTime)} elapsed of ${duration > 0 ? formatTime(duration) : "00:00"}`}
            aria-describedby="playback-progress-help"
            onKeyDown={handleProgressKeyDown}
            className={`relative w-full overflow-hidden bg-white/15 rounded-full ${
              isFullscreen ? "h-1.5" : "h-1"
            }`}
          >
            <div
              className="absolute inset-y-0 left-0 bg-white/50 rounded-full transition-[width] duration-150 progress-fill"
              style={
                { "--progress-width": `${loadedProgress}%` } as CSSProperties
              }
            />
            <div
              className="absolute inset-y-0 left-0 bg-red-600 rounded-full transition-[width] duration-150 progress-fill z-[1]"
              style={
                { "--progress-width": `${currentProgress}%` } as CSSProperties
              }
            >
              <div className="absolute right-0 top-1/2 w-3 h-3 bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        <span id="playback-progress-help" className="sr-only">
          Use left and right arrow keys to seek backward or forward by 10
          seconds.
        </span>

        <span className="text-white text-xs sm:text-sm font-medium whitespace-nowrap tabular-nums">
          {duration > 0 ? `-${formatTime(duration - currentTime)}` : "--:--"}
        </span>
      </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex min-w-0 items-center gap-1 sm:gap-2 md:gap-4">
          <ControlButton
            onClick={() => {
              onTriggerFeedback("play");
              onPlayPause();
            }}
            isActive={activeControl === "play"}
            title={isPlaying ? "Pause" : "Play"}
          >
            <PlayPauseIcon isPlaying={isPlaying} />
          </ControlButton>

          <ControlButton
            onClick={() => {
              onTriggerFeedback("backward");
              onBackward();
            }}
            isActive={activeControl === "backward"}
            title="Rewind 10 seconds"
          >
            <BackwardIcon />
          </ControlButton>

          <ControlButton
            onClick={() => {
              onTriggerFeedback("forward");
              onForward();
            }}
            isActive={activeControl === "forward"}
            title="Forward 10 seconds"
          >
            <ForwardIcon />
          </ControlButton>

          <VolumeControl
            volume={volume}
            isMuted={isMuted}
            isActive={activeControl === "volume"}
            onToggleMute={() => {
              onTriggerFeedback("volume");
              onToggleMute();
            }}
            onVolumeChange={onVolumeChange}
            className="max-lg:[&_input]:hidden"
          />
        </div>

        {title && (
          <div className="pointer-events-none absolute left-1/2 hidden max-w-[34vw] -translate-x-1/2 sm:block sm:max-w-[45vw] md:max-w-[55vw]">
            <h2 className="truncate text-center text-xs font-light text-white sm:text-sm md:text-base lg:text-lg">
              {title}
            </h2>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-1 sm:gap-2 md:gap-4">
          <WatchAudioSubtitleHoverZone
            ref={audioSubHoverRef}
            open={audioSubOpen}
            menuId={audioSubMenuId}
            onOpenChange={setAudioSubOpen}
            onClose={closeAudioSub}
            audioTracks={audioTracks}
            audioTrackId={audioTrackId}
            onAudioTrackChange={onAudioTrackChange ?? (() => {})}
            defaultLanguage={
              defaultLanguageLabel ??
              audioTracks.find((t) => t.isDefault)?.language
            }
            subtitleTracks={subtitleTracks}
            languageSelection={languageSelection}
            onLanguageChange={onLanguageChange ?? (() => {})}
          />
          {qualitySelection && onQualityChange && (
            <div className="ml-1 sm:ml-1.5">
            <WatchSettingsHoverZone
              ref={settingsHoverRef}
              open={settingsOpen}
              menuId={settingsMenuId}
              view={settingsView}
              navDirection={settingsNavDirection}
              onOpenChange={setSettingsOpen}
              onNavigate={navigateSettings}
              onClose={closeSettings}
              panelProps={{
                qualities: videoQualities,
                qualitySelection,
                onQualityChange,
                subtitleTracks,
                languageSelection,
                onLanguageChange: onLanguageChange ?? (() => {}),
                defaultLanguageLabel,
              }}
            />
            </div>
          )}
          <ControlButton
            onClick={() => {
              onTriggerFeedback("fullscreen");
              onToggleFullscreen();
            }}
            isActive={activeControl === "fullscreen"}
            title="Toggle fullscreen"
          >
            <FullscreenIcon isFullscreen={isFullscreen} />
          </ControlButton>
        </div>
      </div>
      </div>
    </div>
  );
}
