import { describe, it, expect } from "vitest";
import {
  dialogEpisodesForSeason,
  normalizeTitleSeasonsFromApi,
  resolveTitleSeasonCount,
} from "./titleEpisodes";
import type { Movie } from "@/types/movie";

describe("titleEpisodes", () => {
  it("returns empty episodes when seasons are missing", () => {
    const movie: Movie = {
      id: "1",
      backdropPath: null,
      contentType: "EPISODE",
      numberOfSeasons: 2,
    };
    expect(dialogEpisodesForSeason(movie, 1)).toEqual([]);
    expect(resolveTitleSeasonCount(movie)).toBe(2);
  });

  it("maps API seasons into dialog episodes", () => {
    const seasons = normalizeTitleSeasonsFromApi([
      {
        id: "s1",
        seasonNumber: 1,
        episodes: [
          {
            id: "e1",
            title: "Pilot",
            overview: "First ep",
            runtime: 24,
            episodeNumber: 1,
            still_path: "/stills/pilot.jpg",
          },
        ],
      },
    ]);

    const movie: Movie = {
      id: "show-1",
      backdropPath: null,
      seasons,
    };

    const episodes = dialogEpisodesForSeason(movie, 1);
    expect(episodes).toHaveLength(1);
    expect(episodes[0]).toMatchObject({
      title: "Pilot",
      seasonId: "s1",
      episodeId: "e1",
      description: "First ep",
      stillPath: "/stills/pilot.jpg",
    });
  });
});