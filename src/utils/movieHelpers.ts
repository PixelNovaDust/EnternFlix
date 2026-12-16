import { Movie } from "@/types/movie";
import { TEXT_LIMITS } from "@/constants/common";
import { config } from "@/lib/env/env";
import { logger } from "@/lib/logger/logger";

type MovieData = Movie;

export const getContentType = (data: MovieData): string => {
  if (data?.contentType === "EPISODE") return "Episode";
  if (data?.contentType === "MOVIE") return "Movie";
  if (data?.contentType === "SCENE") return "Scene";

  if (data?.firstAirDate && data.firstAirDate !== "0001-01-01") return "Episode";
  if (data?.numberOfSeasons && data.numberOfSeasons > 0) return "Episode";

  return "Movie";
};

export const getTruncatedTitle = (
  data: MovieData,
  maxLength: number = TEXT_LIMITS.TITLE_MAX,
): string => {
  const title = data?.title;
  if (!title) return "";
  return title.length > maxLength ? title.slice(0, maxLength) + "..." : title;
};

export const getGenres = (data: MovieData): string => {
  if (data?.genres && data.genres.length > 0) {
    return data.genres
      .slice(0, 2)
      .map((genre) => genre.name)
      .join(", ");
  }
  const contentType = getContentType(data);
  if (contentType === "Episode") {
    return "Drama";
  }
  if (contentType === "Scene") {
    return "Scene";
  }
  return "Action";
};

export const getDuration = (data: MovieData): string => {
  const contentType = getContentType(data);
  if (contentType === "Episode") {
    if (data?.numberOfSeasons) {
      return `${data.numberOfSeasons} Season${data.numberOfSeasons > 1 ? "s" : ""}`;
    }
    return "TV Series";
  } else {
    if (data?.runtime) {
      const hours = Math.floor(data.runtime / 60);
      const minutes = data.runtime % 60;
      if (hours > 0) {
        return `${hours}h ${minutes}m`;
      }
      return `${minutes}m`;
    }
    return contentType === "Scene" ? "Scene" : "Movie";
  }
};

function primaryReleaseDate(data: MovieData): string | undefined {
  const date = data?.releaseDate || data?.firstAirDate;
  if (!date || date === "0001-01-01") return undefined;
  return date;
}

export const getReleaseYear = (data: MovieData): string => {
  const date = primaryReleaseDate(data);
  if (!date) return "Unknown";
  return date.substring(0, 4);
};

/** e.g. `Dec 2026` for title dialog metadata. */
export function formatReleaseMonthYear(data: MovieData): string {
  const raw = primaryReleaseDate(data);
  if (!raw) return "Unknown";

  const datePart = raw.split("T")[0] ?? raw;
  const segments = datePart.split("-").map(Number);
  const year = segments[0];
  const month = segments[1];
  const day = segments[2] ?? 1;
  if (!year || !month || month < 1 || month > 12) {
    return getReleaseYear(data);
  }

  const parsed = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(parsed);
}

/** Absolute CDN URL or site-relative path. Width/format tuning is via `next/image` `sizes` + optimizer. */
export const getImageUrl = (path: string | null | undefined): string => {
  const trimmed = path?.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//.test(trimmed)) {
    return trimmed;
  }

  const base = config.customApi.imageBaseUrl;
  if (!base) {
    logger.error("customApi.imageBaseUrl is not configured");
    return "";
  }
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  const cleanPath = trimmed.startsWith("/") ? trimmed.slice(1) : trimmed;
  return `${cleanBase}${cleanPath}`;
};
