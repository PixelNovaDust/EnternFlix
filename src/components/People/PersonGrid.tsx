"use client";

import { memo, useCallback, useEffect, useState } from "react";
import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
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

function PersonCardSkeleton() {
  return (
    <div
      className={`aspect-[2/3] min-w-0 rounded-sm ${CARD_PLACEHOLDER_BG} animate-pulse`}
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

const SKELETON_COUNT = 14;

const SMALL_VIEWPORT_MQ = "(max-width: 767px)";

function useSmallViewport(): boolean {
  const [isSmall, setIsSmall] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(SMALL_VIEWPORT_MQ).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(SMALL_VIEWPORT_MQ);
    const sync = () => setIsSmall(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return isSmall;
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
  /** Override row grid density (e.g. `PERSON_ROW_GRID_COMPACT_CLASS` on search). */
  gridClassName?: string;
}

export const PersonCard = memo(function PersonCard({
  person,
  index,
  eagerLoadCount,
  onPersonClick,
  warmPerson,
  cancelWarm,
  onCardHover,
  isSmallViewport,
}: {
  person: PersonListItem;
  index: number;
  eagerLoadCount: number;
  onPersonClick: (person: PersonListItem) => void;
  warmPerson: (personId: string, seed?: PersonListItem) => void;
  cancelWarm: () => void;
  onCardHover?: () => void;
  isSmallViewport: boolean;
}) {
  const profileUrl = getImageUrl(person.profile ?? null);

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
        <RemoteImage
          src={profileUrl || null}
          alt=""
          fill
          sizes={IMAGE_SIZES.PERSON_PROFILE}
          originalQuality={!isSmallViewport}
          quality={
            isSmallViewport ? IMAGE_QUALITY.PERSON_PROFILE_CARD : undefined
          }
          loading={index < eagerLoadCount ? "eager" : "lazy"}
          className="object-cover object-top sm:object-center"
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
  eagerLoadCount = 8,
  virtualize = false,
  gridClassName,
}: PersonGridProps) {
  const rowGridClass = gridClassName ?? PERSON_ROW_GRID_CLASS;
  const layoutClass = personGridLayoutClass(rowGridClass);
  const { warmPerson, cancelWarm } = usePrefetchPersonDetail();
  const isSmallViewport = useSmallViewport();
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
          isSmallViewport={isSmallViewport}
        />
      )),
    [
      eagerLoadCount,
      onPersonClick,
      warmPerson,
      cancelWarm,
      onCardHover,
      isSmallViewport,
    ],
  );

  const useVirtual = virtualize && shouldVirtualizeGrid(people.length);

  if (isLoading && people.length === 0) {
    return (
      <div
        className={layoutClass}
        role="status"
        aria-live="polite"
        aria-label="Loading pornstars"
      >
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <div
            key={index}
            className="aspect-[2/3] min-w-0 rounded-sm bg-zinc-800/60 animate-pulse"
            aria-hidden="true"
          />
        ))}
      </div>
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
                isSmallViewport={isSmallViewport}
              />
            ))}
            {isFetchingNextPage
              ? Array.from({ length: loadMoreSkeletonCount }, (_, index) => (
                  <PersonCardSkeleton key={`person-load-more-${index}`} />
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
              <PersonCardSkeleton key={`person-load-more-virtual-${index}`} />
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}