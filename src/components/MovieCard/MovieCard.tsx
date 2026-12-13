"use client";

import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import { IMAGE_QUALITY } from "@/constants/images";
import React, {
  useCallback,
  memo,
  useState,
  lazy,
  Suspense,
  useRef,
  useEffect,
} from "react";
import { MovieCardProps } from "@/types/components";
import { useMovieData } from "@/hooks/ui/useMovieData";
import { useKeyboardHandler } from "@/hooks/ui/useKeyboardHandler";
import { getPositionClass } from "@/utils/layoutHelpers";
import { useCardPreviewHover } from "@/hooks/ui/useCardPreviewHover";
import MovieCardHoverOverlay from "./MovieCardHoverOverlay";
import MovieCardActionButtons from "./MovieCardActionButtons";
import MovieCardMetadata from "./MovieCardMetadata";

const TitleDialog = lazy(() => import("@/components/TitlePage/TitleDialog"));

const MovieCard: React.FC<MovieCardProps> = ({
  data,
  isFirst,
  isLast,
  onMovieClick,
  index = 0,
}) => {
  const [showTitleDialog, setShowTitleDialog] = useState(false);
  const [currentMovieId, setCurrentMovieId] = useState(
    data?.id?.toString() || "",
  );
  const [viewportPosition, setViewportPosition] = useState<
    "left" | "right" | "center"
  >("center");
  const cardRef = useRef<HTMLDivElement>(null);

  const movieData = useMovieData(data);
  const handleKeyPress = useKeyboardHandler();
  const { previewActive, onMouseEnter, onMouseLeave } = useCardPreviewHover();

  const checkViewportPosition = useCallback(() => {
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;

    const leftThreshold = 350;
    const rightThreshold = viewportWidth - 350;

    if (rect.left <= leftThreshold) {
      setViewportPosition("left");
    } else if (rect.right >= rightThreshold) {
      setViewportPosition("right");
    } else {
      setViewportPosition("center");
    }
  }, []);

  useEffect(() => {

    checkViewportPosition();

    const handleScroll = () => {
      checkViewportPosition();
    };

    const scrollContainer = cardRef.current?.closest("#movie-list");
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleScroll);
      return () => scrollContainer.removeEventListener("scroll", handleScroll);
    }
  }, [checkViewportPosition]);

  const handleTitleDialog = useCallback(() => {
    if (onMovieClick && data?.id) {
      onMovieClick(data.id);
      return;
    }
    setCurrentMovieId(data?.id?.toString() || "");
    setShowTitleDialog(true);
  }, [data?.id, onMovieClick]);

  const handleMovieChange = useCallback((newMovieId: string) => {
    setCurrentMovieId(newMovieId);
  }, []);

  const getEffectivePositionClass = () => {
    if (viewportPosition === "left") return "left-0 -translate-x-8";
    if (viewportPosition === "right") return "right-0 translate-x-8";
    return getPositionClass(isFirst || false, isLast || false);
  };

  const [imageLoaded, setImageLoaded] = useState(false);
  const hasImage = Boolean(movieData.backdropUrl);
  const showLoaderBg = hasImage && !imageLoaded;
  const cardTitle = data?.title?.trim() || "Untitled";

  return (
    <div
      ref={cardRef}
      className="relative w-full aspect-video opacity-0 scale-95 animate-fadeInScale transition-all duration-300 ease-in-out"
      style={{ "--card-delay": `${index * 50}ms` } as React.CSSProperties}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <button
        onClick={handleTitleDialog}
        className={`relative w-full h-full border-0 p-0 cursor-pointer block rounded-md overflow-hidden${showLoaderBg ? ` ${CARD_PLACEHOLDER_BG}` : ""}`}
        aria-label={cardTitle}
        title={cardTitle}
      >
        <RemoteImage
          className="object-cover object-center transition duration-300 shadow-xl w-full h-full rounded-md
            md:group-hover/item:opacity-0 delay-300"
          fill
          sizes="(max-width: 640px) 150px, (max-width: 1024px) 180px, 200px"
          src={movieData.backdropUrl || null}
          alt=""
          loading={isFirst ? "eager" : "lazy"}
          priority={isFirst}
          quality={IMAGE_QUALITY.POSTER_CARD}
          placeholder="empty"
          onLoad={() => setImageLoaded(true)}
          fallbackClassName="text-sm md:text-base"
        />
      </button>

      <MovieCardHoverOverlay
        backdropUrl={movieData.backdropUrl}
        positionClass={getEffectivePositionClass()}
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

      {}
      {showTitleDialog && (
        <Suspense fallback={null}>
          <TitleDialog
            isOpen={showTitleDialog}
            titleId={currentMovieId}
            onClose={() => setShowTitleDialog(false)}
            onMovieChange={handleMovieChange}
          />
        </Suspense>
      )}
    </div>
  );
};

export default memo(MovieCard);
