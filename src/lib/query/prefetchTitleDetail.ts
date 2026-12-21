import type { QueryClient } from "@tanstack/react-query";
import {
  sbpTypeToPlaybackScope,
  type SbpContentType,
} from "@/constants/contentTypes";
import { fetchPlaybackManifest } from "@/hooks/api/usePlayback";
import { queryKeys } from "@/lib/query/queryKeys";
import {
  fetchTitleData,
  type TitleData,
} from "@/services/content/titleContent";
import { warmTitleDialogBackdrop } from "@/lib/images/warmRemoteImage";
import type { Movie } from "@/types/movie";

/** Preload the lazy title dialog route chunk (hover / idle). */
export function warmTitleDialogChunk(): void {
  void import("@/components/TitlePage/TitleDialog");
}

export function loadTitleDetailIntoCache(
  queryClient: QueryClient,
  titleId: string,
): Promise<void> {
  if (!titleId) return Promise.resolve();

  const queryKey = queryKeys.title(titleId);
  const existing = queryClient.getQueryData<TitleData>(queryKey);
  if (existing && !existing.seededFromList) return Promise.resolve();

  const cachedQuery = queryClient.getQueryCache().find({ queryKey });
  if (cachedQuery?.state.fetchStatus === "fetching") return Promise.resolve();

  return queryClient
    .prefetchQuery({
      queryKey,
      // Seeded list placeholders are written via setQueryData (marked fresh),
      // so force staleTime=0 to hydrate full detail while still deduplicating.
      staleTime: existing?.seededFromList ? 0 : 1000 * 60 * 5,
      queryFn: async ({ signal }) => {
        const full = await fetchTitleData(titleId, signal);
        warmTitleDialogBackdrop(full.content?.backdropPath ?? null);
        return full;
      },
    })
    .catch(() => {});
}

export function warmTitleDialogBackdropFromMovie(movie?: Movie | null): void {
  warmTitleDialogBackdrop(movie?.backdropPath ?? null);
}

export function loadTitlePlaybackManifestIntoCache(
  queryClient: QueryClient,
  contentId: string,
  contentType?: SbpContentType | string | null,
): void {
  if (!contentId) return;

  const scope = sbpTypeToPlaybackScope(contentType);
  const queryKey = [
    ...queryKeys.playback(scope, contentId, null, null),
    "manifest",
  ] as const;

  if (queryClient.getQueryData(queryKey)) return;

  const cachedQuery = queryClient.getQueryCache().find({ queryKey });
  if (cachedQuery?.state.fetchStatus === "fetching") return;

  void queryClient.prefetchQuery({
    queryKey,
    queryFn: ({ signal }) =>
      fetchPlaybackManifest(scope, contentId, null, null, signal),
    staleTime: 1000 * 60 * 5,
  });
}

const HOVER_PREFETCH_DEBOUNCE_MS = 220;
const HOVER_PREFETCH_MAX_INFLIGHT = 3;

const hoverDebounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
const hoverPrefetchInflight = new Set<string>();
let titleDialogChunkWarmed = false;

function maybeWarmTitleDialogChunkOnce(): void {
  if (titleDialogChunkWarmed) return;
  titleDialogChunkWarmed = true;
  warmTitleDialogChunk();
}

export function cancelTitleCardHoverPrefetch(titleId: string): void {
  const pending = hoverDebounceTimers.get(titleId);
  if (pending) {
    clearTimeout(pending);
    hoverDebounceTimers.delete(titleId);
  }
}

/** Debounced hover prefetch — limits burst when scanning a row. */
export function scheduleTitleCardHoverPrefetch(
  queryClient: QueryClient,
  titleId: string,
  contentType?: SbpContentType | string | null,
): void {
  if (!titleId) return;

  cancelTitleCardHoverPrefetch(titleId);

  hoverDebounceTimers.set(
    titleId,
    setTimeout(() => {
      hoverDebounceTimers.delete(titleId);
      if (hoverPrefetchInflight.has(titleId)) return;
      if (hoverPrefetchInflight.size >= HOVER_PREFETCH_MAX_INFLIGHT) return;

      const cachedTitle = queryClient.getQueryData<TitleData>(
        queryKeys.title(titleId),
      );
      if (cachedTitle && !cachedTitle.seededFromList) {
        loadTitlePlaybackManifestIntoCache(queryClient, titleId, contentType);
        return;
      }

      hoverPrefetchInflight.add(titleId);
      loadTitlePlaybackManifestIntoCache(queryClient, titleId, contentType);
      maybeWarmTitleDialogChunkOnce();

      void loadTitleDetailIntoCache(queryClient, titleId).finally(() => {
        hoverPrefetchInflight.delete(titleId);
      });
    }, HOVER_PREFETCH_DEBOUNCE_MS),
  );
}

/** Title API + dialog playback manifest + lazy chunk before open. */
export function prefetchTitleDetail(
  queryClient: QueryClient,
  titleId: string,
  contentType?: SbpContentType | string | null,
  options?: { includePlayback?: boolean },
): void {
  void loadTitleDetailIntoCache(queryClient, titleId);
  if (options?.includePlayback !== false) {
    loadTitlePlaybackManifestIntoCache(queryClient, titleId, contentType);
  }
  warmTitleDialogChunk();
  titleDialogChunkWarmed = true;
}