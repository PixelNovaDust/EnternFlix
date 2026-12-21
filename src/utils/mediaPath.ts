import type { WatchRouteScope } from "@/constants/contentTypes";
import { rewriteMediaPathToScope } from "@/constants/contentTypes";

const MEDIA_PATH_IN_URL =
  /(?:^|\/)((?:movies?|tv|scenes?)\/[^?#]+)/i;

const ENCODED_TRAVERSAL_OR_SEP = /%(?:2e|2f|5c)/i;

function hasUnsafePathChars(value: string): boolean {
  if (!value) return true;
  if (value.includes("\\") || /[\u0000-\u001f\u007f]/.test(value)) return true;
  if (ENCODED_TRAVERSAL_OR_SEP.test(value)) return true;
  const segments = value.split("?")[0]?.split("#")[0]?.split("/") ?? [];
  return segments.some((seg) => seg === ".." || seg === ".");
}

function originFromBaseUrl(baseUrl?: string): string | null {
  const trimmed = baseUrl?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed.endsWith("/") ? trimmed : `${trimmed}/`);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function isSafeRelativeMediaPath(path: string): boolean {
  const trimmed = path.trim();
  if (!trimmed) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return false;
  if (trimmed.startsWith("//")) return false;
  return !hasUnsafePathChars(trimmed.replace(/^\//, ""));
}

function rawPathFromAbsoluteUrl(rawUrl: string): string {
  const withoutScheme = rawUrl.replace(/^https?:\/\//i, "");
  const slashIdx = withoutScheme.indexOf("/");
  if (slashIdx === -1) return "";
  return withoutScheme.slice(slashIdx + 1);
}

/**
 * Validates that a media reference is either a safe relative path or an
 * http(s) URL on one of the explicitly allowed origins with no traversal.
 */
export function isAllowedMediaUrl(
  pathOrUrl: string,
  allowedOrigins: ReadonlySet<string>,
): boolean {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return false;

  if (!isAbsoluteMediaUrl(trimmed)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith("//")) {
      return false;
    }
    return isSafeRelativeMediaPath(trimmed);
  }

  try {
    const rawPath = rawPathFromAbsoluteUrl(trimmed);
    if (rawPath && hasUnsafePathChars(rawPath)) return false;
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    if (!allowedOrigins.has(parsed.origin)) return false;
    if (hasUnsafePathChars(parsed.pathname.replace(/^\//, ""))) return false;
    return true;
  } catch {
    return false;
  }
}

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

export function isCanonicalMasterPlaylistPath(
  path: string,
  mediaBaseUrl?: string,
): boolean {
  const trimmed = path.trim();
  if (!trimmed) return false;

  if (isAbsoluteMediaUrl(trimmed)) {
    try {
      const rawPath = rawPathFromAbsoluteUrl(trimmed);
      if (rawPath && hasUnsafePathChars(rawPath)) return false;
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return false;
      }
      if (parsed.username || parsed.password) return false;
      if (hasUnsafePathChars(parsed.pathname.replace(/^\//, ""))) return false;
      if (mediaBaseUrl) {
        const allowedOrigin = originFromBaseUrl(mediaBaseUrl);
        if (!allowedOrigin || parsed.origin !== allowedOrigin) {
          return false;
        }
      }
    } catch {
      return false;
    }
  } else {
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith("//")) {
      return false;
    }
    if (hasUnsafePathChars(trimmed.replace(/^\//, ""))) return false;
  }

  const normalized = toRelativeMediaPath(trimmed, mediaBaseUrl)
    .replace(/^\//, "")
    .trim();
  if (!normalized || hasUnsafePathChars(normalized)) return false;
  return /^(movies|tv|scenes)\/[a-zA-Z0-9._-]+\/master\.m3u8$/i.test(normalized);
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