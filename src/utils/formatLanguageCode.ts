import type { SubtitleTrack } from "@/types/playback";

const languageNames =
  typeof Intl !== "undefined"
    ? new Intl.DisplayNames(["en"], { type: "language" })
    : null;

const ISO_LANGUAGE = /^[a-z]{2,3}(-[a-z]{2})?$/i;

export function formatLanguageCode(langCode?: string | null): string {
  const code = langCode?.trim();
  if (!code) return "";

  if (languageNames) {
    try {
      const name = languageNames.of(code);
      if (name) return name;
    } catch {
      // fall through
    }
    const base = code.split(/[-_]/)[0];
    if (base && base !== code) {
      try {
        const baseName = languageNames.of(base);
        if (baseName) return baseName;
      } catch {
        // fall through
      }
    }
  }

  return code;
}

export function subtitleTrackDisplayName(track: SubtitleTrack): string {
  const fromCode = formatLanguageCode(track.language);
  const label = track.label?.trim() ?? "";

  if (fromCode && !ISO_LANGUAGE.test(fromCode)) {
    return fromCode;
  }
  if (label && !ISO_LANGUAGE.test(label)) {
    return label;
  }
  return fromCode || label || "Subtitles";
}