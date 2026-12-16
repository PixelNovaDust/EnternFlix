import type { QueryClient } from "@tanstack/react-query";
import { isEpisodeLike } from "@/constants/contentTypes";
import { queryKeys } from "@/lib/query/queryKeys";
import {
  loadTitleDetailIntoCache,
  loadTitlePlaybackManifestIntoCache,
  warmTitleDialogBackdropFromMovie,
  warmTitleDialogChunk,
} from "@/lib/query/prefetchTitleDetail";
import type { TitleData } from "@/services/content/titleContent";
import type { Movie } from "@/types/movie";

export function isTitleDetailReady(
  data: TitleData | undefined,
): data is TitleData {
  return Boolean(data && !data.seededFromList);
}

export function titleDataFromMovie(movie: Movie): TitleData {
  const mediaType = isEpisodeLike(movie.contentType) ? "tv" : "movie";
  return { content: movie, mediaType, seededFromList: true };
}

/** Placeholder from card data when needed; never replaces an already-complete title cache. */
export function seedTitleQueryCache(
  queryClient: QueryClient,
  titleId: string,
  movie: Movie,
): void {
  if (!titleId) return;
  const queryKey = queryKeys.title(titleId);
  const existing = queryClient.getQueryData<TitleData>(queryKey);

  warmTitleDialogChunk();

  if (existing && !existing.seededFromList) {
    return;
  }

  if (!existing) {
    queryClient.setQueryData(queryKey, titleDataFromMovie(movie));
    warmTitleDialogBackdropFromMovie(movie);
  }

  loadTitleDetailIntoCache(queryClient, titleId);
  loadTitlePlaybackManifestIntoCache(queryClient, titleId, movie.contentType);
}