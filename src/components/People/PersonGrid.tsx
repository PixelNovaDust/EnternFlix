"use client";

import { memo, useCallback, useState } from "react";
import { cn } from "@/utils/cn";
import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import {
  SKELETON_CHASE_CLASS,
  skeletonChaseStyle,
} from "@/constants/skeletonChase";
import PersonGridSkeleton from "@/components/People/PersonGridSkeleton";
import { IMAGE_QUALITY, IMAGE_SIZES } from "@/constants/images";
import { usePrefetchPersonDetail } from "@/hooks/api/usePrefetchPersonDetail";
import type { PersonListItem } from "@/types/movie";
import { getImageUrl } from "@/utils/movieHelpers";
import VirtualizedGridShell, {
  shouldVirtualizeGrid,
} from "@/components/UI/VirtualizedGridShell";
import { useEffectiveGridColumns } from "@/hooks/ui/useEffectiveGridColumns";

const NEXT_PAGE_ROW_SKELETON_COUNT = 3;

export function personGridLoadMoreSkeletonCount(
  itemCount: number,
  columnCount: number,
): number {
  const safeColumns = Math.max(1, columnCount);
  const remainder = itemCount % safeColumns;
  const fillCurrentRow = remainder === 0 ? 0 : safeColumns - remainder;
  return fillCurrentRow + NEXT_PAGE_ROW_SKELETON_COUNT;
}

function PersonCardSkeleton({ index }: { index: number }) {
  return (
    <div
      className={`aspect-[2/3] min-w-0 rounded-sm ${SKELETON_CHASE_CLASS}`}
      style={skeletonChaseStyle(index)}
      aria-hidden="true"
    />
  );
}

/** Portrait cards: fewer columns on phones, more on large desktops. */
export const PERSON_ROW_GRID_CLASS =
  "grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-x-2 gap-y-3 sm:gap-x-2.5 sm:gap-y-3.5 md:gap-x-3 md:gap-y-4 lg:gap-4";

export const PERSON_ROW_GRID_COMPACT_CLASS =
  "grid w-full grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-x-1 gap-y-3.5 sm:gap-x-1.5 sm:gap-y-4 md:gap-y-5";

export const PERSON_GRID_LAYOUT_CLASS = `w-full max-w-[2400px] mx-auto ${PERSON_ROW_GRID_CLASS}`;

function personGridLayoutClass(rowGridClass: string) {
  return `w-full max-w-[2400px] mx-auto ${rowGridClass}`;
}

interface PersonGridProps {
  people: PersonListItem[];
  onPersonClick: (person: PersonListItem) => void;
  onCardHover?: () => void;
  isLoading?: boolean;
  isRefetching?: boolean;
  loadMoreRef?: React.RefObject<HTMLDivElement | null>;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  eagerLoadCount?: number;
  virtualize?: boolean;
  /** Scroll container when rendered inside a scrollable dialog (e.g. ExploreDialog). */
  scrollElementRef?: React.RefObject<HTMLElement | null>;
  /** Override row grid density (e.g. `PERSON_ROW_GRID_COMPACT_CLASS` on search). */
  gridClassName?: string;
  /** Initial loading placeholder count (default 14). */
  loadingSkeletonCount?: number;
}

export const PersonCard = memo(function PersonCard({
  person,
  index,
  eagerLoadCount,
  onPersonClick,
  warmPerson,
  cancelWarm,
  onCardHover,
}: {
  person: PersonListItem;
  index: number;
  eagerLoadCount: number;
  onPersonClick: (person: PersonListItem) => void;
  warmPerson: (personId: string, seed?: PersonListItem) => void;
  cancelWarm: () => void;
  onCardHover?: () => void;
}) {
  const profileUrl = getImageUrl(person.profile ?? null);
  const [resolvedImageUrl, setResolvedImageUrl] = useState<string | null>(null);
  const showImageSkeleton =
    Boolean(profileUrl) && resolvedImageUrl !== profileUrl;

  const handleWarm = useCallback(() => {
    warmPerson(person.id, person);
    onCardHover?.();
  }, [warmPerson, person, onCardHover]);

  return (
    <article className="min-w-0 rounded-sm overflow-hidden">
      <button
        type="button"
        onClick={() => onPersonClick(person)}
        onMouseEnter={handleWarm}
        onMouseLeave={cancelWarm}
        onTouchStart={handleWarm}
        className={`relative w-full aspect-[2/3] block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 ${CARD_PLACEHOLDER_BG}`}
        aria-label={person.name}
        title={person.name}
      >
        {showImageSkeleton ? (
          <span
            className={`absolute inset-0 z-10 pointer-events-none rounded-sm ${SKELETON_CHASE_CLASS}`}
            style={skeletonChaseStyle(index)}
            aria-hidden="true"
          />
        ) : null}
        <RemoteImage
          src={profileUrl || null}
          alt=""
          fill
          sizes={IMAGE_SIZES.PERSON_PROFILE}
          quality={IMAGE_QUALITY.PERSON_PROFILE_CARD}
          loading={index < eagerLoadCount ? "eager" : "lazy"}
          onLoad={() => setResolvedImageUrl(profileUrl)}
          onError={() => setResolvedImageUrl(profileUrl)}
          className={cn(
            "object-cover object-top sm:object-center transition-opacity duration-300",
            showImageSkeleton ? "opacity-0" : "opacity-100",
          )}
          placeholder="empty"
          fallbackClassName={`px-2 sm:px-3 text-center text-xs sm:text-sm rounded-none ${CARD_PLACEHOLDER_BG}`}
        />
      </button>
    </article>
  );
});

export default function PersonGrid({
  people,
  onPersonClick,
  onCardHover,
  isLoading = false,
  isRefetching = false,
  isFetchingNextPage = false,
  eagerLoadCount = 14,
  virtualize = false,
  scrollElementRef,
  gridClassName,
  loadingSkeletonCount = 14,
}: PersonGridProps) {
  const rowGridClass = gridClassName ?? PERSON_ROW_GRID_CLASS;
  const layoutClass = personGridLayoutClass(rowGridClass);
  const { warmPerson, cancelWarm } = usePrefetchPersonDetail();
  const columnCount = useEffectiveGridColumns("person");
  const loadMoreSkeletonCount = isFetchingNextPage
    ? personGridLoadMoreSkeletonCount(people.length, columnCount)
    : 0;

  const renderPersonRow = useCallback(
    (slice: PersonListItem[], startIndex: number) =>
      slice.map((person, offset) => (
        <PersonCard
          key={person.id}
          person={person}
          index={startIndex + offset}
          eagerLoadCount={eagerLoadCount}
          onPersonClick={onPersonClick}
          warmPerson={warmPerson}
          cancelWarm={cancelWarm}
          onCardHover={onCardHover}
        />
      )),
    [
      eagerLoadCount,
      onPersonClick,
      warmPerson,
      cancelWarm,
      onCardHover,
    ],
  );

  const useVirtual = virtualize && shouldVirtualizeGrid(people.length);

  if (isLoading && people.length === 0) {
    return (
      <PersonGridSkeleton
        compact={rowGridClass === PERSON_ROW_GRID_COMPACT_CLASS}
        skeletonCount={loadingSkeletonCount}
      />
    );
  }

  if (!isLoading && people.length === 0) {
    return (
      <p className="text-center text-zinc-400 py-10 sm:py-12 text-base sm:text-lg md:text-xl px-4">
        No pornstars found
      </p>
    );
  }

  return (
    <>
      <div
        className={`transition-opacity duration-200 ${isRefetching ? "opacity-60" : "opacity-100"}`}
        aria-busy={isRefetching}
      >
        {useVirtual ? (
          <div className="w-full max-w-[2400px] mx-auto">
            <VirtualizedGridShell
              items={people}
              columnPreset="person"
              aspectRatio={2 / 3}
              gridClassName={rowGridClass}
              scrollElementRef={scrollElementRef}
              renderRow={renderPersonRow}
            />
          </div>
        ) : (
          <div
            className={layoutClass}
            aria-busy={isFetchingNextPage}
          >
            {people.map((person, index) => (
              <PersonCard
                key={person.id}
                person={person}
                index={index}
                eagerLoadCount={eagerLoadCount}
                onPersonClick={onPersonClick}
                warmPerson={warmPerson}
                cancelWarm={cancelWarm}
                onCardHover={onCardHover}
              />
            ))}
            {isFetchingNextPage
              ? Array.from({ length: loadMoreSkeletonCount }, (_, index) => (
                  <PersonCardSkeleton
                    key={`person-load-more-${index}`}
                    index={people.length + index}
                  />
                ))
              : null}
          </div>
        )}
        {useVirtual && isFetchingNextPage ? (
          <div
            className={layoutClass}
            role="status"
            aria-live="polite"
            aria-label="Loading more performers"
          >
            {Array.from({ length: loadMoreSkeletonCount }, (_, index) => (
              <PersonCardSkeleton
                key={`person-load-more-virtual-${index}`}
                index={people.length + index}
              />
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}