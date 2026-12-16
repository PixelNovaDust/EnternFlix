import { getDuration } from "@/utils/movieHelpers";
import type { DialogEpisode } from "@/types/title";
import type { Movie } from "@/types/movie";

export interface TitleSeasonEpisode {
  id: string;
  title?: string;
  overview?: string;
  runtime?: number;
  seasonId?: string;
  episodeId?: string;
  episodeNumber?: number;
  stillPath?: string | null;
}

export interface TitleSeason {
  id?: string;
  seasonNumber: number;
  episodes?: TitleSeasonEpisode[];
}

function normalizeSeasonNumber(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function resolveTitleSeasonCount(movie: Movie | null | undefined): number {
  if (!movie) return 1;
  if (movie.numberOfSeasons && movie.numberOfSeasons > 0) {
    return movie.numberOfSeasons;
  }
  if (movie.seasons?.length) {
    return movie.seasons.length;
  }
  return 1;
}

export function dialogEpisodesForSeason(
  movie: Movie | null | undefined,
  seasonNumber: number,
): DialogEpisode[] {
  const seasons = movie?.seasons;
  if (!seasons?.length) return [];

  const season =
    seasons.find((s) => s.seasonNumber === seasonNumber) ??
    seasons[seasonNumber - 1];

  const episodes = season?.episodes ?? [];
  return episodes.map((ep, index) => {
    const episodeNumber = ep.episodeNumber ?? index + 1;
    const runtimeLabel =
      ep.runtime != null && ep.runtime > 0
        ? getDuration({ id: ep.id, backdropPath: null, runtime: ep.runtime })
        : "";

    return {
      id: episodeNumber,
      seasonId: ep.seasonId ?? season.id ?? String(seasonNumber),
      episodeId: ep.episodeId ?? ep.id,
      title: ep.title?.trim() || `Episode ${episodeNumber}`,
      duration: runtimeLabel,
      description: ep.overview?.trim() || "",
      stillPath: ep.stillPath ?? null,
    };
  });
}

export function normalizeTitleSeasonsFromApi(
  seasons: unknown,
): TitleSeason[] | undefined {
  if (!Array.isArray(seasons) || seasons.length === 0) return undefined;

  return seasons.map((raw, index) => {
    const row = raw as Record<string, unknown>;
    const seasonNumber = normalizeSeasonNumber(
      row.seasonNumber ?? row.season_number,
      index + 1,
    );
    const episodesRaw = row.episodes;
    const episodes = Array.isArray(episodesRaw)
      ? episodesRaw.map((epRaw, epIndex) => {
          const ep = epRaw as Record<string, unknown>;
          return {
            id: String(ep.id ?? `${seasonNumber}-${epIndex + 1}`),
            title: typeof ep.title === "string" ? ep.title : undefined,
            overview:
              typeof ep.overview === "string"
                ? ep.overview
                : typeof ep.description === "string"
                  ? ep.description
                  : undefined,
            runtime:
              typeof ep.runtime === "number" ? ep.runtime : undefined,
            seasonId: String(row.id ?? seasonNumber),
            episodeId: String(ep.id ?? epIndex + 1),
            episodeNumber: normalizeSeasonNumber(
              ep.episodeNumber ?? ep.episode_number,
              epIndex + 1,
            ),
            stillPath:
              typeof ep.still_path === "string"
                ? ep.still_path
                : typeof ep.stillPath === "string"
                  ? ep.stillPath
                  : null,
          } satisfies TitleSeasonEpisode;
        })
      : undefined;

    return {
      id: row.id != null ? String(row.id) : String(seasonNumber),
      seasonNumber,
      episodes,
    };
  });
}