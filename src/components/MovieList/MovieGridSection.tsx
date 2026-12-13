"use client";

import { useMemo, memo, useState, useCallback } from "react";
import { HOOK_MAP } from "@/constants/hookMap";
import MovieGrid from "@/components/UI/MovieGrid";
import { DynamicMovieListHeader as MovieListHeader } from "@/utils/dynamicImports";
import { getDiscoverExploreParams } from "@/services/content/exploreContent";
import type { Movie } from "@/types/movie";

interface MovieGridSectionProps {
  title: string;
  hookName: string;
  onMovieClick: (movieId: number | string) => void;
  onExplore: (
    title: string,
    movies: Movie[],
    discoverType?: string,
    discoverContent?: string,
    isPaginationEnabled?: boolean,
  ) => void;
}

function MovieGridSection({
  title,
  hookName,
  onMovieClick,
  onExplore,
}: MovieGridSectionProps) {
  const useHook = HOOK_MAP[hookName];
  const { data: response, isLoading, isFetching } = useHook?.() || {};
  const [showExploreButton, setShowExploreButton] = useState(false);

  const movies = useMemo(() => response?.results || [], [response?.results]);

  const showLoadingState = Boolean(isLoading) && movies.length === 0;

  const handleTitleHoverEnter = useCallback(() => {
    setShowExploreButton(true);
  }, []);

  const handleTitleHoverLeave = useCallback(() => {
    setShowExploreButton(false);
  }, []);

  const handleExploreClick = useCallback(() => {
    const discoverParams = getDiscoverExploreParams(hookName);
    if (discoverParams) {
      onExplore(
        title,
        movies,
        discoverParams.type,
        discoverParams.content,
        true,
      );
      return;
    }

    onExplore(title, movies);
  }, [onExplore, title, movies, hookName]);

  if (!useHook) return null;
  if (!showLoadingState && !isFetching && movies.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="px-4 sm:px-8 md:px-12 lg:px-16">
        <MovieListHeader
          title={title}
          showExploreButton={showExploreButton}
          onExploreClick={handleExploreClick}
          onTitleHover={{
            onEnter: handleTitleHoverEnter,
            onLeave: handleTitleHoverLeave,
          }}
        />
      </div>
      <MovieGrid
        movies={movies}
        onMovieClick={onMovieClick}
        isLoading={showLoadingState}
        columns={6}
        eagerLoadCount={6}
      />
    </div>
  );
}

export default memo(MovieGridSection);
