import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { ApiResponse } from "@/types/api";
import type { Movie } from "@/types/movie";
import { isEpisodeLike } from "@/constants/contentTypes";
import {
  normalizeContent,
  type PublicContent,
} from "@/services/content/contentAdapter";

export type MediaType = "movie" | "tv";

export interface TitleData {
  content: Movie;
  mediaType: MediaType;
  /** Placeholder from card/list cache — must refetch full detail before treating as complete. */
  seededFromList?: boolean;
}

export async function fetchTitleData(
  id: string,
  signal?: AbortSignal,
): Promise<TitleData> {
  const response = await customAxios.get<ApiResponse<PublicContent>>(
    requests.fetchContentById(id),
    { signal },
  );
  const payload = response.data.data;
  if (!payload) {
    throw new Error("Content not found");
  }
  const content = normalizeContent(payload);
  const mediaType: MediaType = isEpisodeLike(content.contentType) ? "tv" : "movie";
  return { content, mediaType };
}
