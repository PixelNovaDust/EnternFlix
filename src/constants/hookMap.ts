
import { useDiscover } from "@/hooks/api/useMovies";

export const HOOK_MAP: Record<string, () => ReturnType<typeof useDiscover>> = {
  recentlyAddedAll: () => useDiscover("recent", "all"),
  latestRelease: () => useDiscover("latest", "all"),
  recentlyAdded: () => useDiscover("recent", "movie"),
  allTvShows: () => useDiscover("recent", "tv"),
  recentlyAddedTvShows: () => useDiscover("recent", "tv"),
  latestMovies: () => useDiscover("latest", "movie"),
  latestTvShows: () => useDiscover("latest", "tv"),
  recentlyAddedScenes: () => useDiscover("recent", "scene"),
  latestScenes: () => useDiscover("latest", "scene"),
};