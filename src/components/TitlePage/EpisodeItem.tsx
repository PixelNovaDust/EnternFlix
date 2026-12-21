"use client";

import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import { IMAGE_QUALITY } from "@/constants/images";
import type { EpisodeItemProps } from "@/types/components";
import { useTransition } from "@/contexts/TransitionContext";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import { buildWatchUrl } from "@/utils/contentHelpers";
import { lockWatchLandscapeOrientation } from "@/utils/watchLandscape";
import { usePrefetchWatchPlayback } from "@/hooks/api/usePrefetchWatchPlayback";
import { getImageUrl } from "@/utils/movieHelpers";
import { memo } from "react";

function EpisodeItem({
  episode,
  hasBorder,
  contentId,
}: EpisodeItemProps) {
  const { navigateWithTransition } = useTransition();
  const { dismissAllDialogs } = useDialogActions();
  const prefetchWatchPlayback = usePrefetchWatchPlayback();
  const stillUrl = episode.stillPath ? getImageUrl(episode.stillPath) : null;

  const handleClick = () => {
    if (contentId && episode.seasonId && episode.episodeId) {
      const pathname =
        typeof window === "undefined" ? "/" : window.location.pathname;
      const restoreParams = new URLSearchParams(
        (typeof window === "undefined"
          ? ""
          : window.location.search
        ).replace(/^\?/, ""),
      );
      if (!restoreParams.get("title")) {
        restoreParams.set("title", String(contentId));
      }

      const base = buildWatchUrl(contentId, "tv", {
        from: pathname,
        search: restoreParams.toString()
          ? `?${restoreParams.toString()}`
          : "",
      });
      const watchUrl = `${base}&season=${episode.seasonId}&episode=${episode.episodeId}`;
      prefetchWatchPlayback(
        contentId,
        "tv",
        episode.seasonId,
        episode.episodeId,
      );
      void lockWatchLandscapeOrientation();
      navigateWithTransition(watchUrl, dismissAllDialogs, { delayMs: 0 });
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleClick();
      }}
      className={`flex items-center gap-4 p-4 cursor-pointer hover:bg-white/5 hover:rounded-md transition-all duration-300 ease-out ${
        hasBorder ? "border-b border-white/20" : ""
      }`}
    >
      <div className="text-white/60 text-2xl font-light w-6 text-center">
        {episode.id}
      </div>
      <div
        className={`relative w-36 h-20 rounded overflow-hidden flex-shrink-0 ${CARD_PLACEHOLDER_BG}`}
      >
        <RemoteImage
          src={stillUrl}
          alt=""
          fill
          sizes="144px"
          quality={IMAGE_QUALITY.POSTER_CARD}
          className="object-cover object-center"
          fallbackClassName="rounded"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start text-white/80 mb-2">
          <h3 className="text-sm font-medium">{episode.title}</h3>
          <span className="text-xs text-white/60 ml-4 flex-shrink-0">
            {episode.duration}
          </span>
        </div>
        <p className="text-xs text-white/60 line-clamp-2">
          {episode.description}
        </p>
      </div>
    </div>
  );
}

export default memo(EpisodeItem);