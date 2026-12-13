export interface DiscoverHookParams {
  type: string;
  content: string;
}

export const DISCOVER_HOOK_PARAMS: Record<string, DiscoverHookParams> = {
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

export function getDiscoverExploreParams(
  hookName: string,
): DiscoverHookParams | undefined {
  return DISCOVER_HOOK_PARAMS[hookName];
}