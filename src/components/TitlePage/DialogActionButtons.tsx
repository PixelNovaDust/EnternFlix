"use client";

import { memo } from "react";
import ActionButton from "@/components/Button/ActionButton";
import IconButton from "@/components/Button/IconButton";
import Tooltip from "@/components/UI/Tooltip";
import { DialogActionButtonsProps } from "@/types/title";
import { useTransition } from "@/contexts/TransitionContext";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import { buildWatchUrl } from "@/utils/contentHelpers";
import { lockWatchLandscapeOrientation } from "@/utils/watchLandscape";
import { usePrefetchWatchPlayback } from "@/hooks/api/usePrefetchWatchPlayback";

function DialogActionButtons({
  title,
  contentId,
  contentType,
  onClose,
  onAddToListClick,
  onLikeClick,
}: DialogActionButtonsProps) {
  const { navigateWithTransition } = useTransition();
  const { dismissAllDialogs } = useDialogActions();
  const prefetchWatchPlayback = usePrefetchWatchPlayback();

  const handlePlayClick = () => {
    if (!contentId) return;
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

    prefetchWatchPlayback(contentId, contentType);
    void lockWatchLandscapeOrientation();
    navigateWithTransition(
      buildWatchUrl(contentId, contentType, {
        from: pathname,
        search: restoreParams.toString()
          ? `?${restoreParams.toString()}`
          : "",
      }),
      dismissAllDialogs,
      { delayMs: 0 },
    );
  };

  return (
    <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-0 right-0 px-4 sm:px-8 md:px-16">
      <h1 className="font-bold text-white mb-3 sm:mb-4 md:mb-6 leading-tight tracking-tight text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl">
        {title}
      </h1>

      <div className="flex flex-row items-center gap-2 sm:gap-3">
        <ActionButton
          variant="primary"
          icon="play"
          label="Play"
          onClick={handlePlayClick}
          className="text-xs sm:text-sm md:text-base lg:text-lg py-1 sm:py-1.5 md:py-2 px-4 sm:px-6 md:px-8"
        />
        <Tooltip label="Add to My List">
          <IconButton variant="add" onClick={onAddToListClick} />
        </Tooltip>
        <Tooltip label="I love it">
          <IconButton variant="like" onClick={onLikeClick} />
        </Tooltip>
      </div>
    </div>
  );
}

export default memo(DialogActionButtons);
