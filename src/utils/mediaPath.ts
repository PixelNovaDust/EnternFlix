import type { WatchRouteScope } from "@/constants/contentTypes";
import { rewriteMediaPathToScope } from "@/constants/contentTypes";

const MEDIA_PATH_IN_URL =
  /(?:^|\/)((?:movies?|tv|scenes?)\/[^?#]+)/i;

/**
 * Strips a CDN origin from absolute URLs so we store canonical keys (`scenes/id/...`).
 * Relative paths are returned unchanged (no leading slash).
 */
export function toRelativeMediaPath(
  pathOrUrl: string,
  mediaBaseUrl?: string,
): string {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return "";

  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return trimmed.replace(/^\//, "");
  }

  try {
    const url = new URL(trimmed);
    if (mediaBaseUrl) {
      const base = new URL(
        mediaBaseUrl.endsWith("/") ? mediaBaseUrl : `${mediaBaseUrl}/`,
      );
      if (url.origin === base.origin) {
        return url.pathname.replace(/^\//, "");
      }
    }
    const match = url.pathname.match(MEDIA_PATH_IN_URL);
    if (match?.[1]) {
      return match[1].replace(/^\//, "");
    }
    return url.pathname.replace(/^\//, "");
  } catch {
    return trimmed.replace(/^\//, "");
  }
}

export function normalizePlaybackMediaPath(
  pathOrUrl: string,
  scope: WatchRouteScope | undefined,
  mediaBaseUrl?: string,
): string {
  const relative = toRelativeMediaPath(pathOrUrl, mediaBaseUrl);
  if (!relative) return relative;
  return scope ? rewriteMediaPathToScope(relative, scope) : relative;
}

export function isCanonicalMasterPlaylistPath(path: string): boolean {
  const normalized = toRelativeMediaPath(path).replace(/^\//, "").trim();
  return /^(movies|tv|scenes)\/[^/]+\/master\.m3u8$/i.test(normalized);
}

export function isAbsoluteMediaUrl(pathOrUrl: string): boolean {
  const trimmed = pathOrUrl.trim();
  return trimmed.startsWith("http://") || trimmed.startsWith("https://");
}

/**
 * Keeps absolute URLs from the playback API unchanged; normalizes relative paths only.
 */
export function normalizeMediaReference(
  pathOrUrl: string,
  scope: WatchRouteScope | undefined,
  mediaBaseUrl?: string,
): string {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return "";
  if (isAbsoluteMediaUrl(trimmed)) {
    return trimmed;
  }
  return normalizePlaybackMediaPath(trimmed, scope, mediaBaseUrl);
}

/** Canonical relative key, then prefix with {@link mediaBaseUrl} when configured. */
export function absolutizeMediaReference(
  pathOrUrl: string,
  scope: WatchRouteScope | undefined,
  mediaBaseUrl?: string,
): string {
  const normalized = normalizeMediaReference(pathOrUrl, scope, mediaBaseUrl);
  if (!normalized) return "";
  if (isAbsoluteMediaUrl(normalized)) return normalized;
  const base = mediaBaseUrl?.trim();
  if (!base) return normalized;
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}${normalized.replace(/^\//, "")}`;
}