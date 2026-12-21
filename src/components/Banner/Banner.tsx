"use client";

import { memo, useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import ResponsiveRemoteImage from "@/components/UI/ResponsiveRemoteImage";
import PreviewVideo from "@/components/UI/PreviewVideo";
import PreviewPlaybackControls from "@/components/UI/PreviewPlaybackControls";
import PreviewControlsHitArea from "@/components/UI/PreviewControlsHitArea";
import { usePathname } from "next/navigation";
import { useVideo } from "@/contexts/VideoContext";
import { getImageUrl } from "@/utils/movieHelpers";
import { getContentRating } from "@/utils/contentHelpers";
import { toast } from "sonner";
import { useBanner } from "@/hooks/api/useMovies";
import BannerContent from "@/components/Banner/BannerContent";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import { useDeferredPreviewStart } from "@/hooks/ui/useDeferredPreviewStart";
import { usePreviewHlsPlaybackWithRef } from "@/hooks/video/usePreviewHlsPlayback";
import { usePreviewVideoUrl } from "@/hooks/video/usePreviewVideoUrl";
import { IMAGE_SIZES } from "@/constants/images";
import { usePreviewSuppressedForBanner } from "@/hooks/video/usePreviewSession";
import { PREVIEW_VIDEO_CROSSFADE_CLASS } from "@/constants/video";
import BannerHeroSkeleton from "./BannerHeroSkeleton";
import type { Movie } from "@/types/movie";
import FavoritesBanner from "./FavoritesBanner";
import { usePlayback } from "@/hooks/api/usePlayback";
import { useQueryClient } from "@tanstack/react-query";
import { prefetchTitleDetail } from "@/lib/query/prefetchTitleDetail";
import { sbpTypeToPlaybackScope } from "@/constants/contentTypes";

const Banner = () => {
  const pathname = usePathname();
  const [showContentRating, setShowContentRating] = useState(false);
  const [mainPortalEl, setMainPortalEl] = useState<HTMLElement | null>(null);
  const retryCount = useRef(0);
  const retryScheduled = useRef(false);
  const toastShownRef = useRef(false);
  const lastVideoUrlRef = useRef<string | null>(null);

  const { shouldPauseBanner } = useVideo();
  const { openInfoDialog } = useDialogActions();
  const queryClient = useQueryClient();

  const {
    videoRef,
    isMuted,
    showPreviewVisual,
    isPreviewActive,
    videoEnded,
    resetForNewSource,
    handleVideoEnd,
    handleFirstFrame,
    handlePreviewReady,
    handlePreviewPlay,
    handleReplay,
    toggleMute,
  } = usePreviewHlsPlaybackWithRef();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- portal target only exists on client DOM
    setMainPortalEl(document.getElementById("main-content"));
  }, []);

  const isFavoritesPage = pathname.includes("/favorites");

  const {
    data: banner,
    error,
    isLoading,
    refetch,
  } = useBanner(undefined, { retry: false });

  const movie = useMemo<Movie | undefined>(
    () =>
      banner
        ? {
            id: banner.id,
            slug: banner.slug,
            title: banner.title,
            overview: banner.overview,
            backdropPath: banner.backdropUrl,
            contentRating: banner.contentRating,
            contentType: banner.contentType,
            assets: banner.assets,
          }
        : undefined,
    [banner],
  );

  const bannerPlaybackScope = sbpTypeToPlaybackScope(movie?.contentType);
  const bannerContentId = movie?.id != null ? String(movie.id) : "";
  const bannerPreviewEnabled = Boolean(bannerContentId);
  const [bannerPreviewBoost, setBannerPreviewBoost] = useState(false);
  const bannerPlaybackReady = useDeferredPreviewStart(
    bannerPreviewEnabled,
    3000,
    bannerPreviewBoost,
  );
  const { data: bannerPlayback } = usePlayback(
    bannerPlaybackScope,
    bannerContentId,
    bannerPlaybackReady,
    null,
    null,
    { refineLadder: false },
  );
  const videoUrl = usePreviewVideoUrl(
    movie,
    bannerPlaybackReady,
    bannerPlayback?.preview?.path,
  );
  const bannerPreviewSuppressed = usePreviewSuppressedForBanner();
  const showBannerPreviewVideo =
    bannerPlaybackReady && Boolean(videoUrl);
  const bannerPreviewPaused =
    shouldPauseBanner ||
    bannerPreviewSuppressed ||
    !bannerPlaybackReady;

  useEffect(() => {
    if (!videoUrl) {
      lastVideoUrlRef.current = null;
      return;
    }
    if (lastVideoUrlRef.current === videoUrl) return;
    lastVideoUrlRef.current = videoUrl;
    resetForNewSource();
  }, [videoUrl, resetForNewSource]);

  useEffect(() => {
    if (!banner?.id) return;
    const contentRatingTimer = setTimeout(() => {
      setShowContentRating(true);
    }, 1000);
    return () => clearTimeout(contentRatingTimer);
  }, [banner?.id]);

  useEffect(() => {
    if (isLoading || (movie?.backdropPath && !error)) return;

    if (retryScheduled.current) return;

    if (retryCount.current < 2) {
      retryScheduled.current = true;
      const timer = setTimeout(() => {
        retryCount.current += 1;
        retryScheduled.current = false;
        refetch();
      }, 3000);
      return () => {
        clearTimeout(timer);
        retryScheduled.current = false;
      };
    }

    if (!toastShownRef.current) {
      toastShownRef.current = true;
      toast.info("Featured content unavailable right now.", {
        description: "Check back in a moment.",
        duration: 5000,
      });
    }
  }, [isLoading, error, movie?.backdropPath, refetch]);

  useEffect(() => {
    if (movie?.id) {
      // Avoid eagerly prefetching playback manifest before the deferred preview timer fires.
      prefetchTitleDetail(queryClient, String(movie.id), movie.contentType, {
        includePlayback: false,
      });
    }
  }, [movie?.id, movie?.contentType, queryClient]);

  const handleMoreInfo = () => {
    if (movie?.id) {
      openInfoDialog(String(movie.id), 9999, { seedMovie: movie });
    }
  };

  if (isFavoritesPage) {
    return <FavoritesBanner movie={movie ?? null} />;
  }

  if (isLoading || !movie?.backdropPath) {
    return <BannerHeroSkeleton />;
  }

  const movieTitle = movie.title ?? "Untitled";
  const movieDescription = movie.overview?.trim() ?? "";
  const backdropUrl = getImageUrl(movie.backdropPath);
  const contentRating = getContentRating(movie);

  return (
    <section
      className="relative h-[70vh] sm:h-[80vh] md:h-[92vh] lg:h-[100vh] overflow-hidden"
      role="region"
      aria-label={`Featured banner: ${movieTitle}`}
      onPointerEnter={() => setBannerPreviewBoost(true)}
    >
      <ResponsiveRemoteImage
        className={`absolute inset-0 z-0 w-full h-full object-cover ${PREVIEW_VIDEO_CROSSFADE_CLASS} ${
          showPreviewVisual ? "opacity-0" : "opacity-100"
        }`}
        src={backdropUrl || null}
        alt={`${movieTitle} backdrop`}
        fill
        priority
        sizes={IMAGE_SIZES.HERO_BACKDROP}
        fetchPriority="high"
        fallbackClassName="rounded-none"
      />

      {showBannerPreviewVideo && videoUrl && (
        <PreviewVideo
          ref={videoRef}
          src={videoUrl}
          muted={isMuted}
          paused={bannerPreviewPaused}
          className={`absolute inset-0 z-[1] w-full h-full object-cover ${PREVIEW_VIDEO_CROSSFADE_CLASS} ${
            showPreviewVisual ? "opacity-100" : "opacity-0"
          }`}
          onReady={handlePreviewReady}
          onEnded={handleVideoEnd}
          onPlay={handlePreviewPlay}
          onTimeUpdate={handleFirstFrame}
        />
      )}

      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent pointer-events-none" />

      <BannerContent
        title={movieTitle}
        description={movieDescription}
        movieId={movie.id}
        contentType={movie.contentType}
        contentRating={contentRating}
        onMoreInfoClick={handleMoreInfo}
        showDescription={true}
      />

      {mainPortalEl &&
        createPortal(
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[70vh] sm:h-[80vh] md:h-[92vh] lg:h-[100vh]">
            <div className="pointer-events-auto absolute top-24 right-4 md:top-auto md:bottom-[32%] md:right-8 lg:bottom-[35%] lg:right-12 flex items-center gap-2 sm:gap-3">
              <PreviewControlsHitArea>
                <PreviewPlaybackControls
                  variant="banner"
                  isMuted={isMuted}
                  isPreviewActive={isPreviewActive}
                  videoEnded={videoEnded}
                  hasVideo={Boolean(videoUrl)}
                  onToggleMute={toggleMute}
                  onReplay={handleReplay}
                  replayAriaLabel={`Replay ${movieTitle} preview`}
                />
              </PreviewControlsHitArea>

              {contentRating && (
                <div
                  className={`flex items-center gap-2 sm:gap-3 transition-all duration-700 ease-out ${
                    showContentRating
                      ? "translate-x-0 opacity-100"
                      : "translate-x-full opacity-0"
                  }`}
                >
                  <div className="h-6 sm:h-7 md:h-8 lg:h-9 w-[2px] bg-white/50" />
                  <span className="text-white/50 text-sm sm:text-base md:text-base lg:text-lg font-normal">
                    {contentRating}
                  </span>
                </div>
              )}
            </div>
          </div>,
          mainPortalEl,
        )}
    </section>
  );
};

export default memo(Banner);