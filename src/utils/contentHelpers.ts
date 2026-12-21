import { formatContentRatingBadge } from "@/constants/contentRating";
import {
  sbpTypeToPlaybackScope,
  sbpTypeToWatchQueryValue,
  type SbpContentType,
} from "@/constants/contentTypes";
import { Movie } from "@/types/movie";
import { TEXT_LIMITS } from "@/constants/common";

function resolveSbpTypeForWatch(
  contentType?: SbpContentType | string | null,
): SbpContentType {
  const scope = sbpTypeToPlaybackScope(contentType);
  if (scope === "tv") return "EPISODE";
  if (scope === "scene") return "SCENE";
  return "MOVIE";
}

/**
 * Validates that a navigation target is a safe same-origin relative path.
 * Rejects absolute URLs, protocol-relative URLs, backslashes, and control chars.
 */
export function sanitizeInternalRedirectPath(
  rawPath: string | null | undefined,
): string | null {
  if (!rawPath) return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) return null;
  if (!/^\/(?!\/)/.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed, "http://local.invalid");
    if (parsed.origin !== "http://local.invalid") return null;
    if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) {
      return null;
    }
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return null;
  }
}

export function buildWatchUrl(
  contentId: string | number,
  contentType?: SbpContentType | string | null,
  options?: { from?: string; search?: string },
): string {
  const typeParam = sbpTypeToWatchQueryValue(resolveSbpTypeForWatch(contentType));
  const params = new URLSearchParams({
    id: String(contentId),
    type: typeParam,
  });
  const safeFrom = sanitizeInternalRedirectPath(options?.from);
  if (safeFrom) {
    params.set("from", safeFrom);
  }
  if (options?.search) {
    const extra = new URLSearchParams(options.search.replace(/^\?/, ""));
    extra.forEach((value, key) => {
      if (key !== "id" && key !== "type" && key !== "from") {
        params.set(key, value);
      }
    });
  }
  return `/watch?${params.toString()}`;
}

export const getContentRating = (data: Movie): string => {
  const fromApi = formatContentRatingBadge(data?.contentRating);
  if (fromApi) return fromApi;

  const year = new Date(
    data?.releaseDate || data?.firstAirDate || "",
  ).getFullYear();

  if (year && year < 2000) return "U/A 18+";

  const genreIds = data?.genres?.map((g) => String(g.id)) || [];
  if (genreIds.includes("27") || genreIds.includes("53")) return "U/A 16+";
  if (genreIds.includes("28") || genreIds.includes("80")) return "U/A 13+";
  return "U/A 7+";
};

export const getQuality = (data: Movie): string => {
  return "HD";
};

export const truncateText = (
  text: string | undefined,
  maxLength: number = TEXT_LIMITS.DESCRIPTION_MAX,
): string => {
  if (!text) return "";
  return text.length > maxLength ? text.slice(0, maxLength - 1) + "..." : text;
};
