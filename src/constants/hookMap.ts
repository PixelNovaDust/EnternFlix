
export const DISCOVER_ROW_PARAMS: Record<
  string,
  { type: string; content: string }
> = {
  recentlyAddedAll: { type: "recent", content: "all" },
  latestRelease: { type: "latest", content: "all" },
  recentlyAdded: { type: "recent", content: "movie" },
  allTvShows: { type: "recent", content: "tv" },
  recentlyAddedTvShows: { type: "recent", content: "tv" },
  latestMovies: { type: "latest", content: "movie" },
  latestTvShows: { type: "latest", content: "tv" },
  recentlyAddedScenes: { type: "recent", content: "scene" },
  latestScenes: { type: "latest", content: "scene" },
};

export const HOOK_MAP = DISCOVER_ROW_PARAMS;