"use client";

import { useMemo, useState } from "react";
import DialogEpisodesList from "./DialogEpisodesList";
import {
  dialogEpisodesForSeason,
  resolveTitleSeasonCount,
} from "@/services/content/titleEpisodes";
import type { Movie } from "@/types/movie";

interface DialogTitleEpisodesSectionProps {
  movie: Movie | null | undefined;
  isSeries: boolean;
  contentId?: string;
  detailLoading?: boolean;
}

/** Renders episode list only when API season data exists (no mock placeholders). */
export default function DialogTitleEpisodesSection({
  movie,
  isSeries,
  contentId,
  detailLoading: _detailLoading = false,
}: DialogTitleEpisodesSectionProps) {
  const [selectedSeason, setSelectedSeason] = useState(1);
  const numberOfSeasons = resolveTitleSeasonCount(movie);

  const episodes = useMemo(
    () => dialogEpisodesForSeason(movie, selectedSeason),
    [movie, selectedSeason],
  );

  if (!isSeries) {
    return null;
  }

  if (episodes.length === 0) {
    return null;
  }

  return (
    <DialogEpisodesList
      episodes={episodes}
      selectedSeason={selectedSeason}
      numberOfSeasons={numberOfSeasons}
      onSeasonChange={setSelectedSeason}
      contentId={contentId}
    />
  );
}