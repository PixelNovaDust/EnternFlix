import type { Query, QueryCacheNotifyEvent } from "@tanstack/react-query";
import {
  playbackQueryMatchesWatchTarget,
  type ActiveWatchPlaybackTarget,
} from "@/lib/watch/activeWatchPlaybackQuery";
import {
  getHttpErrorStatus,
  shouldShowApiErrorPage,
} from "@/lib/api/httpError";

export interface ApiErrorSnapshot {
  status?: number;
}

const NON_CRITICAL_QUERY_ROOTS = new Set([
  "title",
  "person",
  "socialPlatform",
  "search",
  "personsSearch",
  "discoverInfinite",
]);

export function isCriticalQueryKey(
  queryKey: readonly unknown[],
  pathname: string,
  activeWatch: ActiveWatchPlaybackTarget | null,
): boolean {
  const root = String(queryKey[0] ?? "");

  if (NON_CRITICAL_QUERY_ROOTS.has(root)) {
    return false;
  }

  if (root === "playback") {
    if (pathname !== "/watch" || !activeWatch) return false;
    return playbackQueryMatchesWatchTarget(queryKey, activeWatch);
  }

  return true;
}

export function shouldSyncCriticalApiErrorOnCacheEvent(
  event: QueryCacheNotifyEvent,
  pathname: string,
  activeWatch: ActiveWatchPlaybackTarget | null,
): boolean {
  if (
    event.type === "observerAdded" ||
    event.type === "observerRemoved" ||
    event.type === "observerResultsUpdated"
  ) {
    return false;
  }

  const query = event.query;
  if (!query) {
    return event.type === "removed";
  }

  return isCriticalQueryKey(query.queryKey, pathname, activeWatch);
}

export function findCriticalApiError(
  queries: Pick<Query, "queryKey" | "state">[],
  pathname: string,
  activeWatch: ActiveWatchPlaybackTarget | null,
): ApiErrorSnapshot | null {
  for (const query of queries) {
    if (query.state.status !== "error") continue;
    if (!isCriticalQueryKey(query.queryKey, pathname, activeWatch)) continue;
    if (!shouldShowApiErrorPage(query.state.error)) continue;
    return { status: getHttpErrorStatus(query.state.error) };
  }
  return null;
}

export function sameApiError(
  a: ApiErrorSnapshot | null,
  b: ApiErrorSnapshot | null,
): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return a.status === b.status;
}