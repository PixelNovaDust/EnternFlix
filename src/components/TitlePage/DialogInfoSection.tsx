"use client";

import { memo, useMemo, useState } from "react";
import { getContentRating } from "@/utils/contentHelpers";
import { DialogInfoSectionProps } from "@/types/title";
import { getDuration } from "@/utils/movieHelpers";
import { usePlayback } from "@/hooks/api/usePlayback";
import { sbpTypeToPlaybackScope } from "@/constants/contentTypes";
import { resolvePlaybackQualityBadge } from "@/services/playback/playbackQuality";

const OVERVIEW_PREVIEW_LENGTH = 125;
const OVERVIEW_TOGGLE_THRESHOLD = 150;
const OVERVIEW_SECTION_HEIGHT_CLASS = "h-36";

function DialogInfoSection({
  releaseYear,
  isTV,
  numberOfSeasons,
  overview,
  contentRating,
  movieData,
}: DialogInfoSectionProps) {
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);

  const contentId = movieData?.id?.toString() ?? "";

  const { data: playbackData } = usePlayback(
    sbpTypeToPlaybackScope(movieData?.contentType),
    contentId,
    Boolean(contentId),
  );

  const rating = movieData
    ? getContentRating(movieData)
    : getContentRating({ id: "", backdropPath: null, contentRating });

  const qualityBadge = useMemo(
    () => resolvePlaybackQualityBadge(playbackData),
    [playbackData],
  );

  const duration = movieData ? getDuration(movieData) : "2h 30m";

  const truncatedOverview = useMemo(() => {
    if (!overview) return "";
    if (overview.length <= OVERVIEW_TOGGLE_THRESHOLD) return overview;

    return `${overview.slice(0, OVERVIEW_PREVIEW_LENGTH).trimEnd()}...`;
  }, [overview]);

  const shouldShowOverviewToggle = overview.length > OVERVIEW_TOGGLE_THRESHOLD;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-white/50 text-xs sm:text-sm md:text-base min-w-0">
          <span>{releaseYear}</span>
          {isTV ? (
            <span>
              {numberOfSeasons} Season{numberOfSeasons > 1 ? "s" : ""}
            </span>
          ) : (
            <span>{duration}</span>
          )}
          {qualityBadge && (
            <span className="border border-white/50 px-1 py-0.5 text-[10px] sm:text-xs text-white/80">
              {qualityBadge}
            </span>
          )}
        </div>

        {rating && (
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="h-6 sm:h-7 md:h-8 w-[2px] bg-white/50" aria-hidden />
            <span className="text-white/50 text-sm sm:text-base font-normal whitespace-nowrap">
              {rating}
            </span>
          </div>
        )}
      </div>

      <div>
        <div
          className={
            shouldShowOverviewToggle ? OVERVIEW_SECTION_HEIGHT_CLASS : undefined
          }
        >
          <div
            className={
              shouldShowOverviewToggle
                ? `overflow-hidden transition-[max-height] duration-300 ease-in-out ${
                    isOverviewExpanded
                      ? `${OVERVIEW_SECTION_HEIGHT_CLASS} overflow-y-auto no-scrollbar`
                      : "max-h-24"
                  }`
                : undefined
            }
          >
            <p className="text-white/80 text-xs sm:text-sm md:text-[15px] leading-relaxed">
              {isOverviewExpanded ? overview : truncatedOverview}
              {shouldShowOverviewToggle && (
                <>
                  {" "}
                  <button
                    type="button"
                    onClick={() => setIsOverviewExpanded((current) => !current)}
                    className="italic text-white/80 text-xs sm:text-sm md:text-[15px] hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors"
                  >
                    {isOverviewExpanded ? "less" : "more"}
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(DialogInfoSection);