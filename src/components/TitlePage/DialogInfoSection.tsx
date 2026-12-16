"use client";

import { memo, useMemo, useState } from "react";
import { getContentRating } from "@/utils/contentHelpers";
import { DialogInfoSectionProps } from "@/types/title";
import { formatReleaseMonthYear, getDuration } from "@/utils/movieHelpers";
import { useTitleDialogPlaybackQualityTier } from "@/contexts/TitleDialogPlaybackContext";
import PlaybackQualityIcon from "@/components/UI/PlaybackQualityIcon";
import {
  TitleDialogInfoMetaSkeleton,
  TitleDialogOverviewSkeleton,
} from "@/components/TitlePage/titleDialogSkeletonParts";

const OVERVIEW_PREVIEW_LENGTH = 125;
const OVERVIEW_TOGGLE_THRESHOLD = 150;
const OVERVIEW_EXPANDED_MAX_HEIGHT_CLASS = "max-h-36";

function DialogInfoSection({
  releaseYear,
  isTV,
  numberOfSeasons,
  overview,
  contentRating,
  movieData,
  detailLoading = false,
}: DialogInfoSectionProps) {
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);

  const qualityIconTier = useTitleDialogPlaybackQualityTier();

  const rating = movieData
    ? getContentRating(movieData)
    : getContentRating({ id: "", backdropPath: null, contentRating });

  const duration = movieData ? getDuration(movieData) : "2h 30m";

  const releaseLabel = movieData
    ? formatReleaseMonthYear(movieData)
    : releaseYear;

  const hasReleaseMeta =
    Boolean(movieData?.releaseDate || movieData?.firstAirDate) ||
  releaseYear !== "Unknown";
  const hasRuntimeMeta = isTV
    ? numberOfSeasons > 0
    : Boolean(movieData?.runtime);
  const overviewPending = detailLoading && !overview?.trim();

  const truncatedOverview = useMemo(() => {
    if (!overview) return "";
    if (overview.length <= OVERVIEW_TOGGLE_THRESHOLD) return overview;

    return `${overview.slice(0, OVERVIEW_PREVIEW_LENGTH).trimEnd()}...`;
  }, [overview]);

  const shouldShowOverviewToggle = overview.length > OVERVIEW_TOGGLE_THRESHOLD;

  const metaPending =
    detailLoading && (!hasReleaseMeta || !hasRuntimeMeta || !rating);

  return (
    <div>
      {metaPending ? (
        <TitleDialogInfoMetaSkeleton />
      ) : (
        <div className="mb-4 flex flex-col gap-2.5 sm:mb-6">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs sm:text-sm md:text-base text-white/50">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="whitespace-nowrap leading-none">
                {releaseLabel}
              </span>
              {isTV ? (
                <span className="whitespace-nowrap leading-none">
                  {numberOfSeasons} Season{numberOfSeasons > 1 ? "s" : ""}
                </span>
              ) : (
                <span className="whitespace-nowrap leading-none">{duration}</span>
              )}
            </div>

            {rating && (
              <div className="flex shrink-0 items-center gap-2 sm:gap-3 leading-none">
                <div
                  className="h-[1em] min-h-[14px] w-[2px] bg-white/50"
                  aria-hidden
                />
                <span className="whitespace-nowrap font-normal">{rating}</span>
              </div>
            )}
          </div>

          {detailLoading && !qualityIconTier ? null : qualityIconTier ? (
            <span
              className="inline-flex items-center text-white/50"
              title={`Up to ${qualityIconTier}p`}
            >
              <PlaybackQualityIcon tier={qualityIconTier} />
              <span className="sr-only">Up to {qualityIconTier}p</span>
            </span>
          ) : null}
        </div>
      )}

      {overviewPending ? (
        <TitleDialogOverviewSkeleton />
      ) : (
        <div
          className={
            shouldShowOverviewToggle
              ? `overflow-hidden transition-[max-height] duration-300 ease-in-out ${
                  isOverviewExpanded
                    ? `${OVERVIEW_EXPANDED_MAX_HEIGHT_CLASS} overflow-y-auto no-scrollbar`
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
      )}
    </div>
  );
}

export default memo(DialogInfoSection);