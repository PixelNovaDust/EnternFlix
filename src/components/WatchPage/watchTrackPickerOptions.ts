import type { PlaybackAudioTrack, SubtitleTrack, VideoQuality } from "@/types/playback";
import {
  formatLanguageCode,
  subtitleTrackDisplayName,
} from "@/utils/formatLanguageCode";
import {
  PLAYBACK_QUALITY_AUTO,
  type PlaybackQualitySelection,
} from "@/utils/playbackQualityLevel";

export interface PickerOption {
  id: string;
  label: string;
}

const ISO_LANGUAGE = /^[a-z]{2,3}(-[a-z]{2})?$/i;

export function audioTrackDisplayName(track: PlaybackAudioTrack): string {
  const name =
    (track.label?.trim() && !ISO_LANGUAGE.test(track.label.trim())
      ? track.label.trim()
      : formatLanguageCode(track.language)) || track.language;
  return track.isDefault ? `${name} [Original]` : name;
}

export function buildAudioPickerOptions(
  tracks: PlaybackAudioTrack[],
  defaultLanguage?: string,
): PickerOption[] {
  if (tracks.length > 0) {
    return tracks.map((t) => ({
      id: t.id,
      label: audioTrackDisplayName(t),
    }));
  }
  if (defaultLanguage) {
    const name = formatLanguageCode(defaultLanguage) || defaultLanguage;
    return [{ id: "default", label: `${name} [Original]` }];
  }
  return [{ id: "default", label: "Original" }];
}

export function buildSubtitlePickerOptions(
  tracks: SubtitleTrack[],
): PickerOption[] {
  return [
    { id: "off", label: "Off" },
    ...tracks.map((t) => ({
      id: t.id,
      label: subtitleTrackDisplayName(t),
    })),
  ];
}

export function buildQualityPickerOptions(
  qualities: VideoQuality[],
): PickerOption[] {
  return [
    { id: PLAYBACK_QUALITY_AUTO, label: "Auto" },
    ...qualities.map((q) => ({
      id: q.name,
      label: q.name,
    })),
  ];
}

export function buildCaptionLanguageOptions(
  tracks: SubtitleTrack[],
  defaultLanguage?: string,
): PickerOption[] {
  if (tracks.length > 0) {
    return [
      { id: "off", label: "Off" },
      ...tracks.map((t) => ({
        id: t.id,
        label: subtitleTrackDisplayName(t),
      })),
    ];
  }
  if (defaultLanguage) {
    return [
      {
        id: "off",
        label: "Off",
      },
      {
        id: "original",
        label: formatLanguageCode(defaultLanguage) || defaultLanguage,
      },
    ];
  }
  return [{ id: "off", label: "Off" }];
}

export function selectedSubtitlePickerId(
  selection: string | null,
): string {
  if (selection === "off" || selection === null) return "off";
  return selection;
}

export function selectedCaptionLanguageId(
  selection: string | null,
): string {
  if (selection === "off") return "off";
  if (selection === null) return "off";
  return selection;
}

export function selectedQualityPickerId(
  selection: PlaybackQualitySelection,
): string {
  return selection;
}