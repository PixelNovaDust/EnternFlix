"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import NotFoundContent from "@/components/NotFound/NotFoundContent";
import {
  findCriticalApiError,
  isCriticalQueryKey,
  sameApiError,
  shouldSyncCriticalApiErrorOnCacheEvent,
  type ApiErrorSnapshot,
} from "@/lib/query/criticalApiQueries";
import {
  activeWatchPlaybackFromSearchParams,
} from "@/lib/watch/activeWatchPlaybackQuery";
import { queryKeys } from "@/lib/query/queryKeys";

export default function CriticalApiErrorGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const watchSearchKey = searchParams.toString();
  const activeWatch = useMemo(() => {
    if (pathname !== "/watch") return null;
    return activeWatchPlaybackFromSearchParams(searchParams);
  }, [pathname, watchSearchKey, searchParams]);
  const watchErrorScopeKey = activeWatch
    ? `${activeWatch.contentType}:${activeWatch.contentId}:${activeWatch.seasonId}:${activeWatch.episodeId}`
    : pathname;

  const [apiError, setApiError] = useState<ApiErrorSnapshot | null>(null);
  const isShowingErrorPageRef = useRef(false);

  useEffect(() => {
    isShowingErrorPageRef.current = apiError !== null;
  }, [apiError]);

  useEffect(() => {
    isShowingErrorPageRef.current = false;
    setApiError(null);
  }, [watchErrorScopeKey]);

  const syncFromCache = useCallback(() => {
    if (isShowingErrorPageRef.current) return;

    queueMicrotask(() => {
      if (isShowingErrorPageRef.current) return;
      const criticalQueries = queryClient
        .getQueryCache()
        .findAll({
          predicate: (query) =>
            isCriticalQueryKey(query.queryKey, pathname, activeWatch),
        });
      const next = findCriticalApiError(
        criticalQueries,
        pathname,
        activeWatch,
      );
      setApiError((prev) => (sameApiError(prev, next) ? prev : next));
    });
  }, [queryClient, pathname, activeWatch]);

  useEffect(() => {
    syncFromCache();
    return queryClient.getQueryCache().subscribe((event) => {
      if (
        !shouldSyncCriticalApiErrorOnCacheEvent(event, pathname, activeWatch)
      ) {
        return;
      }
      syncFromCache();
    });
  }, [queryClient, syncFromCache, pathname, activeWatch]);

  const handleRetry = () => {
    isShowingErrorPageRef.current = false;
    setApiError(null);
    if (activeWatch) {
      const base = queryKeys.playback(
        activeWatch.contentType,
        activeWatch.contentId,
        activeWatch.seasonId,
        activeWatch.episodeId,
      );
      void queryClient.invalidateQueries({ queryKey: base });
      return;
    }
    window.location.reload();
  };

  if (apiError) {
    return (
      <NotFoundContent
        mode="error"
        statusCode={apiError.status}
        onRetry={handleRetry}
      />
    );
  }

  return children;
}