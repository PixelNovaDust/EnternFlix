import { parseWatchQueryType } from "@/constants/contentTypes";

export type ActiveWatchPlaybackTarget = {
  contentType: string;
  contentId: string;
  seasonId: string | null;
  episodeId: string | null;
};

export function activeWatchPlaybackFromSearchParams(
  searchParams: URLSearchParams,
): ActiveWatchPlaybackTarget | null {
  const contentId = searchParams.get("id")?.trim();
  const contentType = parseWatchQueryType(searchParams.get("type"));
  if (!contentId || !contentType) return null;
  return {
    contentType,
    contentId,
    seasonId: searchParams.get("season"),
    episodeId: searchParams.get("episode"),
  };
}

/** React Query keys from {@link queryKeys.playback} (+ manifest / refined suffixes). */
export function playbackQueryMatchesWatchTarget(
  queryKey: readonly unknown[],
  target: ActiveWatchPlaybackTarget,
): boolean {
  if (String(queryKey[0] ?? "") !== "playback") return false;
  const scope = queryKey[1];
  const id = queryKey[2];
  const season = (queryKey[3] ?? null) as string | null;
  const episode = (queryKey[4] ?? null) as string | null;
  return (
    scope === target.contentType &&
    String(id) === target.contentId &&
    season === target.seasonId &&
    episode === target.episodeId
  );
}