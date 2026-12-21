"use client";

import { forwardRef } from "react";
import type { PlaybackAudioTrack, SubtitleTrack } from "@/types/playback";
import SubtitleIcon from "./icons/SubtitleIcon";
import WatchDualColumnPicker from "./WatchDualColumnPicker";
import {
  buildAudioPickerOptions,
  buildSubtitlePickerOptions,
  selectedSubtitlePickerId,
} from "./watchTrackPickerOptions";
import { subtitlesAreOn } from "./watchSubtitleState";
import { WATCH_SUBTITLE_BTN_CLASS } from "./watchControlClasses";

export const WatchAudioSubtitleHoverZone = forwardRef<
  HTMLDivElement,
  {
    open: boolean;
    menuId: string;
    onOpenChange: (open: boolean) => void;
    onClose: () => void;
    audioTracks: PlaybackAudioTrack[];
    audioTrackId: string | null;
    onAudioTrackChange: (id: string) => void;
    defaultLanguage?: string;
    subtitleTracks: SubtitleTrack[];
    languageSelection: string | null;
    onLanguageChange: (trackId: string | null) => void;
  }
>(function WatchAudioSubtitleHoverZone(
  {
    open,
    menuId,
    onOpenChange,
    onClose,
    audioTracks,
    audioTrackId,
    onAudioTrackChange,
    defaultLanguage,
    subtitleTracks,
    languageSelection,
    onLanguageChange,
  },
  ref,
) {
  const hasAudio = audioTracks.length > 0 || Boolean(defaultLanguage);
  const hasSubtitles = subtitleTracks.length > 0;
  const interactive = hasAudio || hasSubtitles;
  const subtitlesOn = subtitlesAreOn(subtitleTracks, languageSelection);

  const audioOptions = buildAudioPickerOptions(audioTracks, defaultLanguage);
  const subtitleOptions = buildSubtitlePickerOptions(subtitleTracks);
  const resolvedAudioId =
    audioTrackId && audioOptions.some((o) => o.id === audioTrackId)
      ? audioTrackId
      : audioOptions[0]?.id ?? "default";

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- hover/click wrapper around native toggle button
    <div
      ref={ref}
      className="relative"
      data-watch-audio-subtitles
      onMouseEnter={() => {
        if (interactive) onOpenChange(true);
      }}
      onMouseLeave={onClose}
    >
      {open && interactive && (
        <div className="absolute bottom-full right-0 z-50 pb-2">
          <WatchDualColumnPicker
            menuId={menuId}
            ariaLabel="Audio and subtitles"
            columns={[
              {
                title: "Audio",
                options: audioOptions,
                selectedId: resolvedAudioId,
                onSelect: onAudioTrackChange,
                disabled: !hasAudio,
              },
              {
                title: "Subtitles",
                options: subtitleOptions.length
                  ? subtitleOptions
                  : [{ id: "off", label: "Off" }],
                selectedId: selectedSubtitlePickerId(languageSelection),
                onSelect: (id) => onLanguageChange(id === "off" ? "off" : id),
                disabled: !hasSubtitles,
              },
            ]}
          />
        </div>
      )}
      <button
        type="button"
        data-watch-subtitle-toggle
        disabled={!interactive}
        aria-label={
          !interactive
            ? "Audio and subtitles unavailable"
            : "Audio and subtitles"
        }
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          if (!interactive) return;
          if (open) {
            onClose();
          } else {
            onOpenChange(true);
          }
        }}
        className={`${WATCH_SUBTITLE_BTN_CLASS} ${
          !interactive
            ? "cursor-not-allowed text-white/25"
            : subtitlesOn
              ? "text-white"
              : "text-white/45 hover:text-white/70"
        }`}
      >
        <SubtitleIcon />
      </button>
    </div>
  );
});