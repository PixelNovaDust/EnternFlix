"use client";

import {
  forwardRef,
  useEffect,
  type ComponentProps,
  type RefObject,
} from "react";
import type { SubtitleTrack, VideoQuality } from "@/types/playback";
import {
  PLAYBACK_QUALITY_AUTO,
  type PlaybackQualitySelection,
} from "@/utils/playbackQualityLevel";
import {
  formatLanguageCode,
  subtitleTrackDisplayName,
} from "@/utils/formatLanguageCode";
import SettingsIcon from "./icons/SettingsIcon";
import LanguageIcon from "./icons/LanguageIcon";
import QualityIcon from "./icons/QualityIcon";
import SubtitleIcon from "./icons/SubtitleIcon";
import { setSubtitlesEnabled, subtitlesAreOn } from "./watchSubtitleState";
import { WATCH_GEAR_BTN_CLASS } from "./watchControlClasses";

const SETTINGS_VALUE_CLASS = "text-white/45";
const SETTINGS_CHEVRON_CLASS = "text-white/40";
const SETTINGS_LABEL_ACTIVE_CLASS = "text-white/65";
const SETTINGS_LABEL_IDLE_CLASS = "text-white";

const SETTINGS_PANEL_CLASS =
  "min-w-[min(19rem,calc(100vw-2rem))] max-w-[min(22rem,calc(100vw-2rem))] rounded-lg bg-zinc-900 shadow-2xl overflow-hidden py-1";

const ROW_TEXT = "text-sm sm:text-base";
const ROW_PAD = "px-3 py-2 sm:px-4 sm:py-2.5";
const MENU_ROW_ICON = "[&_svg]:h-5 [&_svg]:w-5 sm:[&_svg]:h-7 sm:[&_svg]:w-7";

export type WatchSettingsView = "root" | "language" | "quality";
export type WatchSettingsNavDirection = "forward" | "back";

export interface WatchSettingsPanelProps {
  qualities: VideoQuality[];
  qualitySelection: PlaybackQualitySelection;
  onQualityChange: (value: PlaybackQualitySelection) => void;
  subtitleTracks: SubtitleTrack[];
  languageSelection: string | null;
  onLanguageChange: (trackId: string | null) => void;
  defaultLanguageLabel?: string;
  menuId: string;
  view: WatchSettingsView;
  navDirection: WatchSettingsNavDirection;
  onViewChange: (view: WatchSettingsView) => void;
}

function ChevronRight() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      className={`shrink-0 ${SETTINGS_CHEVRON_CLASS}`}
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M9.29 6.71a1 1 0 0 0 0 1.41L13.17 12l-3.88 3.88a1 1 0 1 0 1.42 1.41l4.59-4.59a1 1 0 0 0 0-1.41l-4.59-4.59a1 1 0 0 0-1.42 0z"
      />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
      <path
        fill="currentColor"
        d="M14.71 6.71a1 1 0 0 0-1.42 0L8.7 11.3a1 1 0 0 0 0 1.42l4.59 4.59a1 1 0 0 0 1.42-1.42L11.41 12l3.3-3.29a1 1 0 0 0 0-1.42z"
      />
    </svg>
  );
}

function SettingsSwitch({
  checked,
  disabled,
  label,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onChange(!checked);
      }}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        disabled
          ? "cursor-not-allowed bg-white/15"
          : checked
            ? "bg-blue-500"
            : "bg-white/30"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        } ${disabled ? "opacity-60" : ""}`}
      />
    </button>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" className="shrink-0" aria-hidden>
      <path fill="currentColor" d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
    </svg>
  );
}

export function qualityDisplayLabel(
  selection: PlaybackQualitySelection,
): string {
  return selection === PLAYBACK_QUALITY_AUTO ? "Auto" : selection;
}

export function languageDisplayLabel(
  selection: string | null,
  tracks: SubtitleTrack[],
  fallback?: string,
): string {
  if (selection === "off") return "Off";
  if (selection) {
    const track = tracks.find((t) => t.id === selection);
    if (track) return subtitleTrackDisplayName(track);
  }
  const fallbackName = formatLanguageCode(fallback);
  return fallbackName || fallback || "Original";
}

function buildLanguageOptions(
  subtitleTracks: SubtitleTrack[],
  defaultLanguageLabel?: string,
): { id: string; label: string }[] {
  if (subtitleTracks.length > 0) {
    return subtitleTracks.map((t) => ({
      id: t.id,
      label: subtitleTrackDisplayName(t),
    }));
  }
  return [
    {
      id: "original",
      label:
        formatLanguageCode(defaultLanguageLabel) ||
        defaultLanguageLabel ||
        "Original",
    },
  ];
}

export function WatchSettingsPanel({
  view,
  navDirection,
  onViewChange,
  qualities,
  qualitySelection,
  onQualityChange,
  subtitleTracks,
  languageSelection,
  onLanguageChange,
  defaultLanguageLabel,
  menuId,
}: WatchSettingsPanelProps) {
  const qualityOptions: { id: PlaybackQualitySelection; label: string }[] = [
    { id: PLAYBACK_QUALITY_AUTO, label: "Auto" },
    ...qualities.map((q) => ({
      id: q.name as PlaybackQualitySelection,
      label: q.name,
    })),
  ];

  const languageOptions = buildLanguageOptions(
    subtitleTracks,
    defaultLanguageLabel,
  );

  const pickQuality = (next: PlaybackQualitySelection) => {
    onQualityChange(next);
    onViewChange("root");
  };

  const pickLanguage = (id: string) => {
    onLanguageChange(id === "original" ? null : id);
    onViewChange("root");
  };

  const hasSubtitles = subtitleTracks.length > 0;
  const subtitlesOn = subtitlesAreOn(subtitleTracks, languageSelection);

  const setSubtitlesOn = (next: boolean) => {
    setSubtitlesEnabled(
      subtitleTracks,
      languageSelection,
      onLanguageChange,
      next,
    );
  };

  const menuLabel =
    view === "quality"
      ? "Quality"
      : view === "language"
        ? "Language"
        : "Player settings";

  const navAnimClass =
    navDirection === "forward"
      ? "animate-watchSettingsForward"
      : "animate-watchSettingsBack";

  const submenuRow = `${ROW_PAD} ${ROW_TEXT}`;
  const rootRow = `flex w-full items-center justify-between gap-3 ${submenuRow}`;

  const languageRowActive = subtitlesOn;
  const subtitleRowActive = subtitlesOn;
  const qualityRowActive = qualitySelection !== PLAYBACK_QUALITY_AUTO;

  const labelTone = (active: boolean) =>
    active ? SETTINGS_LABEL_ACTIVE_CLASS : SETTINGS_LABEL_IDLE_CLASS;

  return (
    <div
      id={menuId}
      role="menu"
      tabIndex={-1}
      aria-label={menuLabel}
      className={SETTINGS_PANEL_CLASS}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key !== "Escape") e.stopPropagation();
      }}
    >
      <div key={view} className={navAnimClass}>
        {view === "quality" && (
          <>
            <button
              type="button"
              className={`flex w-full items-center gap-1 ${submenuRow} text-left ${SETTINGS_LABEL_ACTIVE_CLASS} hover:bg-white/10`}
              onClick={() => onViewChange("root")}
            >
              <ChevronLeft />
              <span className="font-medium">Quality</span>
            </button>
            {qualityOptions.map((opt) => {
              const selected = qualitySelection === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  className={`flex w-full items-center justify-between gap-3 ${submenuRow} text-left hover:bg-white/10 ${
                    selected ? "text-white" : SETTINGS_VALUE_CLASS
                  }`}
                  onClick={() => pickQuality(opt.id)}
                >
                  <span>{opt.label}</span>
                  <span className="w-6 flex justify-end">
                    {selected ? <CheckIcon /> : null}
                  </span>
                </button>
              );
            })}
          </>
        )}

        {view === "language" && (
          <>
            <button
              type="button"
              className={`flex w-full items-center gap-1 ${submenuRow} text-left ${SETTINGS_LABEL_ACTIVE_CLASS} hover:bg-white/10`}
              onClick={() => onViewChange("root")}
            >
              <ChevronLeft />
              <span className="font-medium">Language</span>
            </button>
            {languageOptions.map((opt) => {
              const selected =
                opt.id === "original"
                  ? languageSelection === null
                  : languageSelection === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  className={`flex w-full items-center justify-between gap-3 ${submenuRow} text-left hover:bg-white/10 ${
                    selected ? "text-white" : SETTINGS_VALUE_CLASS
                  }`}
                  onClick={() => pickLanguage(opt.id)}
                >
                  <span>{opt.label}</span>
                  <span className="w-6 flex justify-end">
                    {selected ? <CheckIcon /> : null}
                  </span>
                </button>
              );
            })}
          </>
        )}

        {view === "root" && (
          <>
            <button
              type="button"
              role="menuitem"
              disabled={!hasSubtitles || !subtitlesOn}
              className={`${rootRow} text-left text-white hover:bg-white/10 disabled:opacity-50 disabled:pointer-events-none`}
              onClick={() => onViewChange("language")}
            >
              <span
                className={`flex min-w-0 flex-1 items-center gap-3 ${MENU_ROW_ICON} ${labelTone(languageRowActive)}`}
              >
                <LanguageIcon />
                <span>Language</span>
              </span>
              <span
                className={`flex shrink-0 items-center gap-0.5 whitespace-nowrap ${SETTINGS_VALUE_CLASS}`}
              >
                {languageDisplayLabel(
                  languageSelection,
                  subtitleTracks,
                  defaultLanguageLabel,
                )}
                <span className={SETTINGS_CHEVRON_CLASS}>
                  <ChevronRight />
                </span>
              </span>
            </button>
            <div
              className={`${rootRow} text-white ${
                hasSubtitles ? "" : "opacity-50"
              }`}
            >
              <span
                className={`flex min-w-0 flex-1 items-center gap-3 ${MENU_ROW_ICON} ${labelTone(subtitleRowActive)}`}
              >
                <SubtitleIcon />
                <span>Subtitle</span>
              </span>
              <SettingsSwitch
                label="Subtitles"
                checked={subtitlesOn}
                disabled={!hasSubtitles}
                onChange={setSubtitlesOn}
              />
            </div>
            <button
              type="button"
              role="menuitem"
              className={`${rootRow} text-left text-white hover:bg-white/10`}
              onClick={() => onViewChange("quality")}
            >
              <span
                className={`flex min-w-0 flex-1 items-center gap-3 ${MENU_ROW_ICON} ${labelTone(qualityRowActive)}`}
              >
                <QualityIcon />
                <span>Quality</span>
              </span>
              <span
                className={`flex shrink-0 items-center gap-0.5 whitespace-nowrap ${SETTINGS_VALUE_CLASS}`}
              >
                {qualityDisplayLabel(qualitySelection)}
                <span className={SETTINGS_CHEVRON_CLASS}>
                  <ChevronRight />
                </span>
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export const WatchSettingsHoverZone = forwardRef<
  HTMLDivElement,
  {
    open: boolean;
    menuId: string;
    view: WatchSettingsView;
    navDirection: WatchSettingsNavDirection;
    onOpenChange: (open: boolean) => void;
    onNavigate: (view: WatchSettingsView) => void;
    onClose: () => void;
    panelProps: Omit<
      ComponentProps<typeof WatchSettingsPanel>,
      "menuId" | "view" | "navDirection" | "onViewChange"
    >;
  }
>(function WatchSettingsHoverZone(
  {
    open,
    menuId,
    view,
    navDirection,
    onOpenChange,
    onNavigate,
    onClose,
    panelProps,
  },
  ref,
) {
  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- hover/click wrapper around native toggle button
    <div
      ref={ref}
      className="relative"
      data-watch-settings
      onMouseEnter={() => onOpenChange(true)}
      onMouseLeave={onClose}
    >
      {open && (
        <div className="absolute bottom-full right-0 z-50 pb-2">
          <WatchSettingsPanel
            {...panelProps}
            view={view}
            navDirection={navDirection}
            onViewChange={onNavigate}
            menuId={menuId}
          />
        </div>
      )}
      <button
        type="button"
        aria-label="Settings"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          if (open) {
            onClose();
          } else {
            onOpenChange(true);
          }
        }}
        className={WATCH_GEAR_BTN_CLASS}
      >
        <SettingsIcon />
      </button>
    </div>
  );
});

export function useWatchSettingsDismiss(
  open: boolean,
  view: WatchSettingsView,
  rootRef: RefObject<HTMLElement | null>,
  onOpenChange: (open: boolean) => void,
  onNavigate: (view: WatchSettingsView) => void,
) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (view !== "root") {
          onNavigate("root");
          return;
        }
        onOpenChange(false);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) {
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, view, rootRef, onOpenChange, onNavigate]);
}

export function useWatchMenuDismiss(
  open: boolean,
  rootRef: RefObject<HTMLElement | null>,
  onOpenChange: (open: boolean) => void,
) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onOpenChange(false);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) {
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, rootRef, onOpenChange]);
}