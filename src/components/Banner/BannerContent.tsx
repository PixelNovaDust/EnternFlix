"use client";

import { memo } from "react";
import ActionButton from "@/components/Button/ActionButton";
import { BannerContentProps } from "@/types/components";
import { useTransition } from "@/contexts/TransitionContext";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import { buildWatchUrl } from "@/utils/contentHelpers";
import { lockWatchLandscapeOrientation } from "@/utils/watchLandscape";
import { usePrefetchWatchPlayback } from "@/hooks/api/usePrefetchWatchPlayback";

export default function BannerContent({
  title,
  description,
  movieId,
  contentType,
  contentRating,
  onMoreInfoClick,
  showDescription = false,
  showActions = true,
  placement = "home",
}: BannerContentProps) {
  const { navigateWithTransition } = useTransition();
  const { dismissAllDialogs } = useDialogActions();
  const prefetchWatchPlayback = usePrefetchWatchPlayback();

  const copyWidthClass =
    placement === "category"
      ? "w-full min-w-0 max-w-[min(100%,36rem)] sm:max-w-2xl md:max-w-3xl lg:max-w-4xl xl:max-w-5xl"
      : "w-full min-w-0 max-w-[min(100%,20rem)] sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl 2xl:max-w-3xl";

  const descriptionClampClass =
    placement === "category"
      ? "line-clamp-2 sm:line-clamp-3 md:line-clamp-4 lg:line-clamp-5 xl:line-clamp-6"
      : "line-clamp-2 sm:line-clamp-3 md:line-clamp-4 lg:line-clamp-5 xl:line-clamp-6";

  const handlePlayClick = () => {
    if (movieId === undefined) return;
    const pathname =
      typeof window === "undefined" ? "/" : window.location.pathname;
    const currentParams =
      typeof window === "undefined" ? "" : window.location.search;

    prefetchWatchPlayback(String(movieId), contentType);
    const watchUrl = buildWatchUrl(movieId, contentType, {
      from: pathname,
      search: currentParams,
    });
    void lockWatchLandscapeOrientation();
    navigateWithTransition(watchUrl, dismissAllDialogs, { delayMs: 0 });
  };

  return (
    <div
      className={`absolute left-0 right-0 z-20 px-4 sm:px-6 md:px-10 lg:px-14 xl:px-16 ${
        placement === "category"
          ? "bottom-3 sm:bottom-4 md:bottom-6 lg:bottom-8"
          : "bottom-[26%] sm:bottom-[28%] md:bottom-1/3 lg:bottom-[38%] xl:bottom-2/5"
      }`}
    >
      <div className={copyWidthClass}>
        <h1
          className={`font-bold text-white leading-[1.1] tracking-tight [text-wrap:balance] break-words transition-all duration-700 ease-out ${
            placement === "category"
              ? "mb-1.5 sm:mb-2 md:mb-3"
              : "mb-2 sm:mb-3 md:mb-4 lg:mb-6"
          } ${
            showDescription
              ? "text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl"
              : "text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl 2xl:text-7xl"
          }`}
        >
          {title}
        </h1>

        <div
          className={`overflow-hidden transition-all duration-700 ease-out ${
            showDescription
              ? "max-h-[3.25rem] sm:max-h-32 md:max-h-40 lg:max-h-48 xl:max-h-56 opacity-100 mb-3 sm:mb-4 md:mb-6 lg:mb-8"
              : "max-h-0 opacity-0 mb-0"
          }`}
        >
          <p
            className={`text-white/90 leading-snug sm:leading-relaxed text-sm sm:text-base md:text-lg lg:text-xl xl:text-[1.35rem] ${descriptionClampClass}`}
          >
            {description}
          </p>
        </div>
      </div>

      {showActions && movieId !== undefined && onMoreInfoClick && (
        <div className="flex flex-row items-center gap-2 sm:gap-3 mt-4 sm:mt-6">
          <ActionButton
            variant="primary"
            icon="play"
            label="Play"
            ariaLabel={`Play ${title}`}
            onClick={handlePlayClick}
            className="text-xs sm:text-sm md:text-base lg:text-lg px-4 sm:px-6 md:px-8"
          />
          <ActionButton
            variant="secondary"
            icon="info"
            label="More Info"
            ariaLabel={`More info about ${title}`}
            onClick={onMoreInfoClick}
            className="text-xs sm:text-sm md:text-base lg:text-lg px-4 sm:px-6 md:px-8"
          />
        </div>
      )}
    </div>
  );
}
