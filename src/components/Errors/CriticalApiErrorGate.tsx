"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import NotFoundContent from "@/components/NotFound/NotFoundContent";
import {
  getHttpErrorStatus,
  shouldShowApiErrorPage,
} from "@/lib/api/httpError";

interface ApiErrorSnapshot {
  status?: number;
}

function isCriticalQueryKey(
  queryKey: readonly unknown[],
  pathname: string,
): boolean {
  const root = String(queryKey[0] ?? "");

  switch (root) {
    case "title":
    case "person":
    case "socialPlatform":
    case "search":
    case "personsSearch":
      return false;
    case "playback":
      return pathname === "/watch";
    default:
      return true;
  }
}

function findCriticalApiError(
  queries: {
    queryKey: readonly unknown[];
    state: { status: string; error: unknown };
  }[],
  pathname: string,
): ApiErrorSnapshot | null {
  for (const query of queries) {
    if (query.state.status !== "error") continue;
    if (!isCriticalQueryKey(query.queryKey, pathname)) continue;
    if (!shouldShowApiErrorPage(query.state.error)) continue;
    return { status: getHttpErrorStatus(query.state.error) };
  }
  return null;
}

function sameApiError(
  a: ApiErrorSnapshot | null,
  b: ApiErrorSnapshot | null,
): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return a.status === b.status;
}

export default function CriticalApiErrorGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const [apiError, setApiError] = useState<ApiErrorSnapshot | null>(null);
  const isShowingErrorPageRef = useRef(false);

  useEffect(() => {
    isShowingErrorPageRef.current = apiError !== null;
  }, [apiError]);

  const syncFromCache = useCallback(() => {
    if (isShowingErrorPageRef.current) return;

    queueMicrotask(() => {
      if (isShowingErrorPageRef.current) return;
      const next = findCriticalApiError(
        queryClient.getQueryCache().getAll(),
        pathname,
      );
      setApiError((prev) => (sameApiError(prev, next) ? prev : next));
    });
  }, [queryClient, pathname]);

  useEffect(() => {
    syncFromCache();
    return queryClient.getQueryCache().subscribe(() => {
      syncFromCache();
    });
  }, [queryClient, syncFromCache]);

  const handleRetry = () => {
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