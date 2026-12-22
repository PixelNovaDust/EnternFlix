"use client";

import { useEffect, useState, useMemo, useCallback, useRef, memo } from "react";
import { MovieListProps } from "@/types/components";
import { HOOK_MAP } from "@/constants/hookMap";
import { useDiscoverRow } from "@/hooks/api/useDiscoverRow";
import { Movie } from "@/types/movie";
import {
  DynamicScrollButton as ScrollButton,
  DynamicMovieListRow as MovieListRow,
} from "@/utils/dynamicImports";
import MovieListHeader from "@/components/MovieList/MovieListHeader";
import { useDialogActions, useDialogIsOpen } from "@/hooks/ui/useDialogManager";
import { useMovieScroll } from "@/hooks/ui/useMovieScroll";
import { useBodyOverflow } from "@/hooks/ui/useBodyOverflow";
import { useHoverState } from "@/hooks/ui/useHoverState";
import MovieListSkeleton from "@/components/MovieList/MovieListSkeleton";
import QueryErrorState from "@/components/UI/QueryErrorState";
import { getDiscoverExploreParams } from "@/services/content/exploreContent";
import { MOVIE_LIST_CARD_TRACK_HEIGHT_CLASS } from "@/components/MovieList/movieListRowLayout";

const MovieList: React.FC<MovieListProps> = ({ hookName, title }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftButton, setShowLeftButton] = useState(false);
  const [showRightButton, setShowRightButton] = useState(false);
  const [rowHasOverflow, setRowHasOverflow] = useState(false);
  const [showExploreButton, setShowExploreButton] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  const { data: response, error, isLoading, refetch } = useDiscoverRow(hookName);
  const isDialogOpen = useDialogIsOpen();
  const { openExploreDialog, openInfoDialog } = useDialogActions();

  const movies = useMemo(() => response?.results || [], [response?.results]);
  const listMovies = useMemo(() => movies.slice(0, 20), [movies]);

  const { setOverflowVisible, setOverflowHidden } =
    useBodyOverflow(isDialogOpen);

  const {
    isHovered: showButtons,
    handleMouseEnter,
    handleMouseLeave,
  } = useHoverState(setOverflowVisible, setOverflowHidden);

  const shouldShowInteractiveScroll =
    rowHasOverflow && (showButtons || isCompactViewport);

  const checkScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    const overflow = scrollWidth > clientWidth + 2;
    setRowHasOverflow(overflow);
    setShowLeftButton(overflow && scrollLeft > 1);
    setShowRightButton(overflow && scrollLeft + clientWidth < scrollWidth - 2);
  }, []);

  const { scroll } = useMovieScroll(scrollRef, checkScrollButtons);

  const handleTitleHoverEnter = useCallback(() => {
    setShowExploreButton(true);
  }, []);

  const handleTitleHoverLeave = useCallback(() => {
    setShowExploreButton(false);
  }, []);

  const handleExploreClick = useCallback(() => {
    const discoverParams = getDiscoverExploreParams(hookName);
    const previewMovies = movies.slice(0, 20);
    if (discoverParams) {
      openExploreDialog(
        title,
        previewMovies,
        undefined,
        discoverParams.type,
        discoverParams.content,
        false,
      );
      return;
    }

    openExploreDialog(title, previewMovies);
  }, [openExploreDialog, title, movies, hookName]);

  const handleMovieClick = useCallback(
    (movie: Movie) => {
      openInfoDialog(String(movie.id), 10000, { seedMovie: movie });
    },
    [openInfoDialog],
  );

  useEffect(() => {
    const syncViewport = () => {
      setIsCompactViewport(window.innerWidth <= 768);
    };
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      checkScrollButtons();
    };

    const currentRef = scrollRef.current;
    if (!currentRef) return;

    currentRef.addEventListener("scroll", handleScroll, { passive: true });
    checkScrollButtons();

    const resizeObserver = new ResizeObserver(() => checkScrollButtons());
    resizeObserver.observe(currentRef);

    return () => {
      currentRef.removeEventListener("scroll", handleScroll);
      resizeObserver.disconnect();
    };
  }, [movies, checkScrollButtons]);

  useEffect(() => {
    if (!showButtons && !isCompactViewport) return;
    checkScrollButtons();
    const id = requestAnimationFrame(() => checkScrollButtons());
    return () => cancelAnimationFrame(id);
  }, [showButtons, isCompactViewport, checkScrollButtons, listMovies]);

  if (!HOOK_MAP[hookName]) {
    return null;
  }

  const showRowError = movies.length === 0 && Boolean(error) && !isLoading;
  const showRowSkeleton = movies.length === 0 && isLoading && !error;

  if (showRowSkeleton) {
    return <MovieListSkeleton title={title} />;
  }

  const rowHeader = (
    <div className="px-4 md:px-12">
      <MovieListHeader
        title={title}
        showExploreButton={showExploreButton && movies.length > 0}
        onExploreClick={handleExploreClick}
        onTitleHover={{
          onEnter: handleTitleHoverEnter,
          onLeave: handleTitleHoverLeave,
        }}
      />
    </div>
  );

  if (showRowError) {
    return (
      <div className="mt-4 space-y-4 relative overflow-visible">
        {rowHeader}
        <div className="px-3 sm:px-4 md:px-12">
          <QueryErrorState
            compact
            message="Could not load titles for this row."
            onRetry={() => void refetch()}
          />
        </div>
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <div className="mt-4 space-y-4 relative overflow-visible">
        {rowHeader}
        <div
          className={`flex min-w-0 items-center px-3 sm:px-4 md:px-12 ${MOVIE_LIST_CARD_TRACK_HEIGHT_CLASS}`}
          role="status"
        >
          <p className="text-white/50 text-sm">
            No titles in this row right now.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mt-4 space-y-4 relative overflow-visible">
        {rowHeader}
        <div
          className="relative min-w-0 w-full max-w-full overflow-visible group/movielist"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleMouseEnter}
          onBlur={handleMouseLeave}
          role="region"
          aria-label={`${title} carousel`}
        >
          <ScrollButton
            direction="left"
            onClick={() => scroll("left")}
            show={
              !isDialogOpen &&
              shouldShowInteractiveScroll &&
              showLeftButton
            }
          />

          <MovieListRow
            movies={listMovies}
            scrollRef={scrollRef}
            onMovieClick={handleMovieClick}
          />

          <ScrollButton
            direction="right"
            onClick={() => scroll("right")}
            show={
              !isDialogOpen &&
              shouldShowInteractiveScroll &&
              showRightButton
            }
          />
        </div>
      </div>

    </>
  );
};

export default memo(MovieList);
