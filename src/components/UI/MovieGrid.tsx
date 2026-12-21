"use client";

import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import { IMAGE_QUALITY } from "@/constants/images";
import MovieGridSkeleton from "@/components/UI/MovieGridSkeleton";
import { Movie } from "@/types/movie";
import { MovieGridProps } from "@/types/components";
import {
  getImageUrl,
  getTruncatedTitle,
  getGenres,
  getDuration,
  getReleaseYear,
  getContentType,
} from "@/utils/movieHelpers";
import { useKeyboardHandler } from "@/hooks/ui/useKeyboardHandler";
import { getCardPositionClass } from "@/utils/layoutHelpers";
import {
} from "@/utils/dynamicImports";
import MovieCardHoverOverlay from "@/components/MovieCard/MovieCardHoverOverlay";
import MovieCardActionButtons from "@/components/MovieCard/MovieCardActionButtons";
import MovieCardMetadata from "@/components/MovieCard/MovieCardMetadata";
import { memo, useCallback, useState } from "react";
import { useCardPreviewHover } from "@/hooks/ui/useCardPreviewHover";
import { usePrefetchTitleDetail } from "@/hooks/api/usePrefetchTitleDetail";
import VirtualizedGridShell, {
  shouldVirtualizeGrid,
} from "@/components/UI/VirtualizedGridShell";

interface MovieCardItemProps {
  movie: Movie;
  index: number;
  columns: number;
  disableHover: boolean;
  disableAnimation: boolean;
  eagerLoadCount: number;
  onMovieClick: (movie: Movie) => void;
  onCardHover?: () => void;
  handleKeyPress: (
    event: React.KeyboardEvent,
    callback: () => void,
  ) => void;
}

const MovieCardItem = memo(function MovieCardItem({
  movie,
  index,
  columns,
  disableHover,
  disableAnimation,
  eagerLoadCount,
  onMovieClick,
  onCardHover,
  handleKeyPress,
}: MovieCardItemProps) {
  const backdropUrl = getImageUrl(movie?.backdropPath);
  const cardTitle = movie?.title?.trim() || "Untitled";
  const positionClass = getCardPositionClass(index, columns);
  const [imageLoaded, setImageLoaded] = useState(false);
  const hasImage = Boolean(backdropUrl);
  const showLoaderBg = hasImage && !imageLoaded;
  const prefetchTitleDetail = usePrefetchTitleDetail();
  const { previewActive, onMouseEnter, onMouseLeave } = useCardPreviewHover();

  const warmTitleDialog = () => {
    if (movie?.id) {
      prefetchTitleDetail(String(movie.id), movie.contentType);
    }
  };

  const handleCardMouseEnter = () => {
    onMouseEnter();
    warmTitleDialog();
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- hover wrapper around native card button
    <div
      className={`group/item relative z-0 w-full aspect-video transition-all duration-300 ease-in-out ${
        disableHover ? "" : "hover:z-card-hover focus-within:z-card-hover"
      } ${
        disableAnimation
          ? "opacity-100"
          : "opacity-0 scale-95 animate-fadeInScale"
      }`}
      onMouseEnter={disableHover ? warmTitleDialog : handleCardMouseEnter}
      onMouseLeave={disableHover ? undefined : onMouseLeave}
    >
      <button
        className={`w-full h-full border-0 p-0 cursor-pointer block rounded overflow-hidden relative${showLoaderBg ? ` ${CARD_PLACEHOLDER_BG}` : ""}`}
        onClick={() => onMovieClick(movie)}
        onTouchStart={warmTitleDialog}
        onMouseEnter={onCardHover}
        aria-label={cardTitle}
        title={cardTitle}
      >
        <RemoteImage
          className="object-cover object-center transition-opacity duration-500 shadow-xl w-full h-full rounded"
          src={backdropUrl || null}
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
          loading={index < eagerLoadCount ? "eager" : "lazy"}
          quality={IMAGE_QUALITY.POSTER_GRID}
          onLoad={() => setImageLoaded(true)}
          fallbackClassName="rounded"
        />
      </button>

      {!disableHover && (
        <MovieCardHoverOverlay
          backdropUrl={backdropUrl}
          positionClass={positionClass}
          previewActive={previewActive}
          data={movie}
          navigateToTitle={() => onMovieClick(movie)}
          handleKeyPress={handleKeyPress}
        >
          <div data-prevent-title-open className="pointer-events-auto self-start">
            <MovieCardActionButtons
              contentId={movie.id?.toString() || ""}
              title={movie?.title || "this title"}
              contentType={movie.contentType || "MOVIE"}
              onAddClick={() => {}}
              onLikeClick={() => {}}
              onInfoClick={() => onMovieClick(movie)}
              handleKeyPress={handleKeyPress}
            />
          </div>
          <MovieCardMetadata
            truncatedTitle={getTruncatedTitle(movie)}
            releaseYear={getReleaseYear(movie)}
            contentType={getContentType(movie)}
            duration={getDuration(movie)}
            genres={getGenres(movie)}
            data={movie}
          />
        </MovieCardHoverOverlay>
      )}
    </div>
  );
});

const GRID_COLS_CLASS: Record<number, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4",
  5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
  6: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-6",
};

function getMovieGridColsClass(columns: number): string {
  return (
    GRID_COLS_CLASS[columns] ??
    "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
  );
}

const MOVIE_GRID_GAP_DEFAULT =
  "gap-x-2 gap-y-3 sm:gap-x-3 sm:gap-y-4 md:gap-y-5 lg:gap-y-5";

/** Tighter columns, looser rows — used on global search. */
export const MOVIE_ROW_GRID_SEARCH_GAP =
  "gap-x-1.5 gap-y-4 sm:gap-x-2 sm:gap-y-5 md:gap-y-6 lg:gap-y-6";

export function movieRowGridClass(
  columns: number,
  gapClass = MOVIE_GRID_GAP_DEFAULT,
): string {
  return `grid ${getMovieGridColsClass(columns)} ${gapClass}`;
}

function MovieGrid({
  movies,
  onMovieClick,
  columns = 4,
  disableHover = false,
  disableAnimation = false,
  fullWidth = false,
  eagerLoadCount = 0,
  onCardHover,
  isLoading = false,
  virtualize = false,
  scrollElementRef,
  gridClassName,
  loadingSkeletonCount = 10,
}: MovieGridProps) {
  const handleKeyPress = useKeyboardHandler();

  const renderMovieRow = useCallback(
    (slice: Movie[], startIndex: number) =>
      slice.map((movie, offset) => (
        <MovieCardItem
          key={movie.id}
          movie={movie}
          index={startIndex + offset}
          columns={columns}
          disableHover={disableHover}
          disableAnimation={disableAnimation}
          eagerLoadCount={eagerLoadCount}
          onMovieClick={onMovieClick}
          onCardHover={onCardHover}
          handleKeyPress={handleKeyPress}
        />
      )),
    [
      columns,
      disableHover,
      disableAnimation,
      eagerLoadCount,
      onMovieClick,
      onCardHover,
      handleKeyPress,
    ],
  );

  if (isLoading) {
    return (
      <MovieGridSkeleton
        columns={columns}
        fullWidth={fullWidth}
        gridClassName={gridClassName}
        skeletonCount={loadingSkeletonCount}
      />
    );
  }

  const rowGridClass =
    gridClassName ?? movieRowGridClass(columns, MOVIE_GRID_GAP_DEFAULT);

  const useVirtual = virtualize && shouldVirtualizeGrid(movies.length);

  return (
    <div
      className={`pb-6 sm:pb-8 md:pb-10 ${
        fullWidth ? "px-0" : "px-4 sm:px-8 md:px-12 lg:px-16"
      }`}
    >
      {useVirtual ? (
        <VirtualizedGridShell
          items={movies}
          columnPreset={columns}
          aspectRatio={16 / 9}
          gridClassName={rowGridClass}
          scrollElementRef={scrollElementRef}
          renderRow={renderMovieRow}
        />
      ) : (
        <div data-movie-grid className={rowGridClass}>
          {movies.map((movie, index) => (
            <MovieCardItem
              key={movie.id}
              movie={movie}
              index={index}
              columns={columns}
              disableHover={disableHover}
              disableAnimation={disableAnimation}
              eagerLoadCount={eagerLoadCount}
              onMovieClick={onMovieClick}
              onCardHover={onCardHover}
              handleKeyPress={handleKeyPress}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(MovieGrid);