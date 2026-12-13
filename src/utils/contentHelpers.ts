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
  if (options?.from) {
    params.set("from", options.from);
  }
  if (options?.search) {
    const extra = new URLSearchParams(options.search.replace(/^\?/, ""));
    extra.forEach((value, key) => {
      if (
        key !== "id" &&
        key !== "type" &&
        key !== "title" &&
        key !== "cast"
      ) {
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
