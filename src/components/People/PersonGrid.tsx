"use client";

import RemoteImage, { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import type { PersonListItem } from "@/types/movie";
import { getImageUrl } from "@/utils/movieHelpers";

interface PersonGridProps {
  people: PersonListItem[];
  onPersonClick: (personId: string, personName: string) => void;
  onCardHover?: () => void;
  isLoading?: boolean;
  isRefetching?: boolean;
  loadMoreRef?: React.RefObject<HTMLDivElement | null>;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
}

export default function PersonGrid({
  people,
  onPersonClick,
  onCardHover,
  isLoading = false,
  isRefetching = false,
  loadMoreRef,
  hasNextPage = false,
  isFetchingNextPage = false,
}: PersonGridProps) {
  if (isLoading && people.length === 0) {
    const skeletonClass =
      "aspect-[2/3] rounded-sm bg-zinc-800/60 animate-pulse";
    return (
      <div
        className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-2 sm:gap-2.5"
        role="status"
        aria-live="polite"
        aria-label="Loading pornstars"
      >
        <div className={skeletonClass} aria-hidden="true" />
        <div className={skeletonClass} aria-hidden="true" />
        <div className={`${skeletonClass} hidden sm:block`} aria-hidden="true" />
        <div className={`${skeletonClass} hidden md:block`} aria-hidden="true" />
        <div className={`${skeletonClass} hidden md:block`} aria-hidden="true" />
        <div className={`${skeletonClass} hidden lg:block`} aria-hidden="true" />
        <div className={`${skeletonClass} hidden xl:block`} aria-hidden="true" />
        <div className={`${skeletonClass} hidden xl:block`} aria-hidden="true" />
      </div>
    );
  }

  if (!isLoading && people.length === 0) {
    return (
      <p className="text-center text-gray-400 py-12 text-xl">No pornstars found</p>
    );
  }

  return (
    <>
      <div
        className={`grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-2 sm:gap-2.5 transition-opacity duration-200 ${isRefetching ? "opacity-60 pointer-events-none" : "opacity-100"}`}
        aria-busy={isRefetching}
      >
        {people.map((person) => {
          const profileUrl = getImageUrl(person.profile ?? null, "w342");

          return (
            <article key={person.id} className="rounded-sm overflow-hidden">
              <button
                type="button"
                onClick={() => onPersonClick(person.id, person.name)}
                onMouseEnter={onCardHover}
                className={`relative w-full aspect-[2/3] block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 ${CARD_PLACEHOLDER_BG}`}
                aria-label={person.name}
                title={person.name}
              >
                <RemoteImage
                  src={profileUrl || null}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 28vw, (max-width: 1024px) 18vw, 12vw"
                  className="object-cover object-center"
                  placeholder="empty"
                  fallbackClassName={`px-3 text-center rounded-none ${CARD_PLACEHOLDER_BG}`}
                />
              </button>
            </article>
          );
        })}
      </div>

      {hasNextPage && (
        <div ref={loadMoreRef} className="h-10" aria-hidden="true" />
      )}
      {isFetchingNextPage && (
        <p className="py-6 text-center text-sm text-zinc-400">Loading more...</p>
      )}
    </>
  );
}