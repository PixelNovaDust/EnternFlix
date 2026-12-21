"use client";

import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import { IMAGE_QUALITY, IMAGE_SIZES } from "@/constants/images";
import React, { useCallback, memo, useRef } from "react";
import { MovieCardProps } from "@/types/components";
import { useMovieData } from "@/hooks/ui/useMovieData";
import { useKeyboardHandler } from "@/hooks/ui/useKeyboardHandler";
import {
  computeMovieCardHoverNudgeX,
  getMovieCardHoverAnchor,
  getMovieCardHoverOverlayWidthPx,
  getMovieCardHoverPositionClass,
} from "@/utils/layoutHelpers";
import {
  MOVIE_CARD_HOVER_SCALE,
  MOVIE_LIST_ROW_EDGE_GUTTER_PX,
} from "@/components/MovieList/movieListRowLayout";
import { useLayoutEffect, useState } from "react";
import { useCardPreviewHover } from "@/hooks/ui/useCardPreviewHover";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import { usePrefetchTitleDetail } from "@/hooks/api/usePrefetchTitleDetail";
import MovieCardHoverOverlay from "./MovieCardHoverOverlay";
import MovieCardActionButtons from "./MovieCardActionButtons";
import MovieCardMetadata from "./MovieCardMetadata";

const MovieCard: React.FC<MovieCardProps> = ({
  data,
  isFirst,
  isLast,
  onMovieClick,
  index = 0,
  viewportPosition = "center",
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { openInfoDialog } = useDialogActions();
  const prefetchTitleDetail = usePrefetchTitleDetail();
  const { previewActive, onMouseEnter, onMouseLeave } = useCardPreviewHover();
  const handleKeyPress = useKeyboardHandler();
  const movieData = useMovieData(data);

  const handleTitleDialog = useCallback(() => {
    if (!data?.id) return;
    if (onMovieClick) {
      onMovieClick(data);
      return;
    }
    openInfoDialog(String(data.id), 10000, { seedMovie: data });
  }, [data, onMovieClick, openInfoDialog]);

  const warmTitleDialog = useCallback(() => {
    if (data?.id) {
      prefetchTitleDetail(String(data.id), data.contentType);
    }
  }, [data, prefetchTitleDetail]);

  const [hoverNudgeX, setHoverNudgeX] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [overlayMounted, setOverlayMounted] = useState(false);

  const handleCardMouseEnter = useCallback(() => {
    setOverlayMounted(true);
    onMouseEnter();
    warmTitleDialog();
  }, [onMouseEnter, warmTitleDialog]);

  const handleCardMouseLeave = useCallback(() => {
    onMouseLeave();
  }, [onMouseLeave]);

  const hoverAnchor = getMovieCardHoverAnchor({
    viewportPosition,
    isFirst,
    isLast,
  });
  const positionClass = getMovieCardHoverPositionClass(hoverAnchor);

  useLayoutEffect(() => {
    if (!previewActive || !cardRef.current) {
      return;
    }

    const measure = () => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const overlayWidth = getMovieCardHoverOverlayWidthPx();
      setHoverNudgeX(
        computeMovieCardHoverNudgeX(
          rect,
          hoverAnchor,
          overlayWidth,
          MOVIE_CARD_HOVER_SCALE,
          MOVIE_LIST_ROW_EDGE_GUTTER_PX,
        ),
      );
    };

    measure();
    const row = cardRef.current.closest('[role="list"]');
    window.addEventListener("resize", measure);
    row?.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      row?.removeEventListener("scroll", measure);
    };
  }, [previewActive, hoverAnchor]);

  const hasImage = Boolean(movieData.backdropUrl);
  const showLoaderBg = hasImage && !imageLoaded;
  const cardTitle = data?.title?.trim() || "Untitled";

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- hover wrapper around native card button
    <div
      ref={cardRef}
      className="relative w-full aspect-video transition-all duration-300 ease-in-out"
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
    >
      <button
        onClick={handleTitleDialog}
        onTouchStart={warmTitleDialog}
        onKeyDown={(e) => handleKeyPress(e, handleTitleDialog)}
        className={`relative w-full h-full border-0 p-0 cursor-pointer block rounded-md overflow-hidden${showLoaderBg ? ` ${CARD_PLACEHOLDER_BG}` : ""}`}
        aria-label={cardTitle}
        title={cardTitle}
      >
        <RemoteImage
          className="object-cover object-center transition duration-300 shadow-xl w-full h-full rounded-md md:group-hover/item:opacity-0 delay-300"
          fill
          sizes={IMAGE_SIZES.CARD_BACKDROP}
          src={movieData.backdropUrl || null}
          alt=""
          loading={index < 2 ? "eager" : "lazy"}
          quality={IMAGE_QUALITY.POSTER_CARD}
          onLoad={() => setImageLoaded(true)}
          fallbackClassName="rounded"
        />
      </button>

      {overlayMounted ? (
        <MovieCardHoverOverlay
          backdropUrl={movieData.backdropUrl}
          positionClass={positionClass}
          hoverAnchor={hoverAnchor}
          hoverNudgeX={hoverNudgeX}
          viewportPosition={viewportPosition}
          previewActive={previewActive}
          data={data}
          navigateToTitle={handleTitleDialog}
          handleKeyPress={handleKeyPress}
        >
          <div data-prevent-title-open className="pointer-events-auto self-start">
            <MovieCardActionButtons
              contentId={data?.id?.toString() || ""}
              title={data?.title || "this title"}
              contentType={data?.contentType || "MOVIE"}
              onAddClick={() => {}}
              onLikeClick={() => {}}
              onInfoClick={handleTitleDialog}
              handleKeyPress={handleKeyPress}
            />
          </div>
          <MovieCardMetadata
            truncatedTitle={movieData.truncatedTitle}
            releaseYear={movieData.releaseYear}
            contentType={movieData.contentType}
            duration={movieData.duration}
            genres={movieData.genres}
            data={data}
          />
        </MovieCardHoverOverlay>
      ) : null}
    </div>
  );
};

export default memo(MovieCard);