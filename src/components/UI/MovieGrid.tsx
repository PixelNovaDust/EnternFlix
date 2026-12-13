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
  DynamicMovieCardHoverOverlay as MovieCardHoverOverlay,
  DynamicMovieCardActionButtons as MovieCardActionButtons,
  DynamicMovieCardMetadata as MovieCardMetadata,
} from "@/utils/dynamicImports";
import { memo, useState } from "react";
import { useCardPreviewHover } from "@/hooks/ui/useCardPreviewHover";

interface MovieCardItemProps {
  movie: Movie;
  index: number;
  columns: number;
  disableHover: boolean;
  disableAnimation: boolean;
  eagerLoadCount: number;
  onMovieClick: (movieId: number | string) => void;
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
  const backdropUrl = getImageUrl(movie?.backdropPath, "w780");
  const cardTitle = movie?.title?.trim() || "Untitled";
  const positionClass = getCardPositionClass(index, columns);
  const [imageLoaded, setImageLoaded] = useState(false);
  const hasImage = Boolean(backdropUrl);
  const showLoaderBg = hasImage && !imageLoaded;
  const { previewActive, onMouseEnter, onMouseLeave } = useCardPreviewHover();

  return (
    <div
      className={`group/item relative z-0 w-full aspect-video transition-all duration-300 ease-in-out hover:z-[80] focus-within:z-[80] ${
        disableAnimation
          ? "opacity-100"
          : "opacity-0 scale-95 animate-fadeInScale"
      }`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <button
        className={`w-full h-full border-0 p-0 cursor-pointer block rounded overflow-hidden relative${showLoaderBg ? ` ${CARD_PLACEHOLDER_BG}` : ""}`}
        onClick={() => onMovieClick(movie.id)}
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
          navigateToTitle={() => onMovieClick(movie.id)}
          handleKeyPress={handleKeyPress}
        >
          <div data-prevent-title-open className="pointer-events-auto self-start">
            <MovieCardActionButtons
              contentId={movie.id?.toString() || ""}
              title={movie?.title || "this title"}
              contentType={movie.contentType || "MOVIE"}
              onAddClick={() => {}}
              onLikeClick={() => {}}
              onInfoClick={() => onMovieClick(movie.id)}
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
}: MovieGridProps) {
  const handleKeyPress = useKeyboardHandler();

  if (isLoading) {
    return <MovieGridSkeleton columns={columns} fullWidth={fullWidth} />;
  }

  const gridCols =
    {
      2: "grid-cols-1 sm:grid-cols-2",
      3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4",
      5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
      6: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-6",
    }[columns] ||
    "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

  return (
    <div
      className={`pb-6 sm:pb-8 md:pb-10 ${
        fullWidth ? "px-0" : "px-4 sm:px-8 md:px-12 lg:px-16"
      }`}
    >
      <div
        className={`grid ${gridCols} gap-x-2 gap-y-3 sm:gap-x-3 sm:gap-y-4 md:gap-y-5 lg:gap-y-5`}
      >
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
    </div>
  );
}

export default memo(MovieGrid);
