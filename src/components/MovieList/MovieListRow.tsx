"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Movie } from "@/types/movie";
import { DynamicMovieCard as MovieCard } from "@/utils/dynamicImports";
import { MovieListRowProps } from "@/types/components";
import { useMovieListRowHoverLayout } from "@/hooks/ui/useMovieListRowHoverLayout";
function MovieListRow({
  movies,
  scrollRef,
  onMovieClick,
  onRowCardHoverChange,
}: MovieListRowProps) {
  const [suppressHover, setSuppressHover] = useState(false);
  const hoverResumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleScrollActivity = useCallback(() => {
    setSuppressHover(true);
    if (hoverResumeTimer.current) {
      clearTimeout(hoverResumeTimer.current);
    }

    hoverResumeTimer.current = setTimeout(() => {
      setSuppressHover(false);
      hoverResumeTimer.current = null;
    }, 150);
  }, []);

  const { onCardHoverEnter, onCardHoverLeave, viewportPositionForIndex } =
    useMovieListRowHoverLayout(
      scrollRef,
      handleScrollActivity,
      onRowCardHoverChange,
    );

  useEffect(
    () => () => {
      if (hoverResumeTimer.current) {
        clearTimeout(hoverResumeTimer.current);
      }
    },
    [],
  );

  return (
    <div className="relative -mb-36 min-w-0 w-full max-w-full">
      <div
        ref={scrollRef}
        className="flex flex-nowrap gap-2 overflow-x-auto overflow-y-visible w-full max-w-full min-w-0 h-full no-scrollbar scroll-smooth pb-36 px-3 sm:px-4 md:px-12 overscroll-x-contain"
        role="list"
        aria-label="Titles in this row"
      >
        {movies.map((movie: Movie, index: number) => (
          <div
            key={movie.id}
            role="listitem"
            className={`flex-none w-[200px] sm:w-[240px] md:w-[280px] lg:w-[320px] relative z-0 ${
              suppressHover ? "" : "group/item hover:z-card-hover"
            }`}
            onMouseEnter={() => onCardHoverEnter(index)}
            onMouseLeave={onCardHoverLeave}
          >
            <MovieCard
              data={movie}
              isFirst={index === 0}
              isLast={index === movies.length - 1}
              onMovieClick={onMovieClick}
              index={index}
              viewportPosition={viewportPositionForIndex(index)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(MovieListRow);
