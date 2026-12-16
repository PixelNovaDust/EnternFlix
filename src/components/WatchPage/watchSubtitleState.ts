import type { SubtitleTrack } from "@/types/playback";

export function defaultSubtitleTrackId(tracks: SubtitleTrack[]): string | null {
  return tracks.find((t) => t.default)?.id ?? tracks[0]?.id ?? null;
}

export function subtitlesAreOn(
  tracks: SubtitleTrack[],
  selection: string | null,
): boolean {
  return tracks.length > 0 && selection !== "off" && selection !== null;
}

export function toggleSubtitleSelection(
  tracks: SubtitleTrack[],
  selection: string | null,
  onChange: (trackId: string | null) => void,
): void {
  if (tracks.length === 0) return;
  if (subtitlesAreOn(tracks, selection)) {
    onChange("off");
    return;
  }
  onChange(
    selection && selection !== "off"
      ? selection
      : defaultSubtitleTrackId(tracks),
  );
}

export function setSubtitlesEnabled(
  tracks: SubtitleTrack[],
  selection: string | null,
  onChange: (trackId: string | null) => void,
  enabled: boolean,
): void {
  if (tracks.length === 0) return;
  if (!enabled) {
    onChange("off");
    return;
  }
  onChange(
    selection && selection !== "off"
      ? selection
      : defaultSubtitleTrackId(tracks),
  );
}