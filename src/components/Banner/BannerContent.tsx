"use client";

import { memo } from "react";
import ActionButton from "@/components/Button/ActionButton";
import { BannerContentProps } from "@/types/components";
import { useTransition } from "@/contexts/TransitionContext";
import { useDialogManager } from "@/hooks/ui/useDialogManager";
import { buildWatchUrl } from "@/utils/contentHelpers";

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
  const { dismissAllDialogs } = useDialogManager();

  const handlePlayClick = () => {
    if (movieId === undefined) return;
    const pathname =
      typeof window === "undefined" ? "/" : window.location.pathname;
    const currentParams =
      typeof window === "undefined" ? "" : window.location.search;

    const watchUrl = buildWatchUrl(movieId, contentType, {
      from: pathname,
      search: currentParams,
    });
    navigateWithTransition(watchUrl, dismissAllDialogs);
  };

  return (
    <div
      className={`absolute left-0 right-0 z-20 px-4 sm:px-8 md:px-12 lg:px-16 ${
        placement === "category"
          ? "bottom-4 md:bottom-6 lg:bottom-8"
          : "bottom-1/3 md:bottom-1/3 lg:bottom-2/5"
      }`}
    >
      {}
      <h1
        className={`font-bold text-white leading-tight tracking-tight transition-all duration-700 ease-out ${
          placement === "category"
            ? "mb-2 sm:mb-2 md:mb-3"
            : "mb-3 sm:mb-4 md:mb-6"
        } ${
          showDescription
            ? "text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl"
            : "text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl"
        }`}
      >
        {title}
      </h1>

      {}
      <div
        className={`overflow-hidden transition-all duration-700 ease-out ${
          showDescription
            ? "max-h-32 opacity-100 mb-4 sm:mb-6 md:mb-8"
            : "max-h-0 opacity-0 mb-0"
        }`}
      >
        <p
          className={`text-white/90 leading-relaxed text-base sm:text-lg md:text-xl line-clamp-3 ${
            placement === "category"
              ? "max-w-2xl md:max-w-3xl lg:max-w-4xl"
              : "max-w-md md:max-w-lg lg:max-w-xl"
          }`}
        >
          {description}
        </p>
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
