import type { PlaybackInfo } from "@/types/playback";
import type { Movie } from "@/types/movie";

export function playbackInfoFromContent(content: Movie): PlaybackInfo {
  return {
    title: content.title ?? "Untitled",
    overview: content.overview ?? "",
    casts: (content.casts ?? []).map((cast) => ({
      id: cast.id,
      name: cast.name,
    })),
  };
}