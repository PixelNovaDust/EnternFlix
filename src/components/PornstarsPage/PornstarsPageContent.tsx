"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import PageLayout from "@/components/Layout/PageLayout";
import PersonSortDirectionButton from "@/components/PornstarsPage/PersonSortDirectionButton";
import PersonSortDropdown from "@/components/PornstarsPage/PersonSortDropdown";
import PersonGrid from "@/components/People/PersonGrid";
import { usePersonsSearch } from "@/hooks/api/useMovies";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import {
  buildPersonSortSearchParams,
  parsePersonListSortFromParams,
  personSortSupportsDirection,
  togglePersonSortDirection,
  type PersonListSort,
  type PersonSortDirection,
} from "@/constants/personSearchSort";
import { cn } from "@/utils/cn";
import type { PersonListItem } from "@/types/movie";
import { usePrefetchPersonList } from "@/hooks/api/usePrefetchPersonList";
import { useInfiniteScrollSentinel } from "@/hooks/ui/useInfiniteScrollSentinel";
import { warmCastDialogChunk } from "@/lib/query/prefetchPersonDetail";
import { getImageUrl } from "@/utils/movieHelpers";

const STICKY_TOOLBAR_HEIGHT_PX = 68;

export default function PornstarsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLElement>(null);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [heroTitleInView, setHeroTitleInView] = useState(true);

  const { sort, direction } = parsePersonListSortFromParams(searchParams);

  const {
    data: peopleData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = usePersonsSearch("", sort, direction, true);

  const people = useMemo(() => {
    if (!peopleData?.pages) return [];
    return peopleData.pages.flatMap((page) => page.results);
  }, [peopleData]);

  usePrefetchPersonList(people, `${sort}:${direction}`);

  const totalCount =
    peopleData?.pages?.[0]?.pagination.totalElements ?? people.length;

  const isInitialLoading = isLoading && people.length === 0;
  const isResultsRefetching =
    isFetching && !isFetchingNextPage && people.length > 0;

  const { openCastDialog } = useDialogActions();

  const applyPersonSort = useCallback(
    (nextSort: PersonListSort, nextDirection: PersonSortDirection) => {
      const params = buildPersonSortSearchParams(
        nextSort,
        nextDirection,
        searchParams,
      );
      const query = params.toString();
      const nextUrl = query ? `${pathname}?${query}` : pathname;
      router.replace(nextUrl, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const directionEnabled = personSortSupportsDirection(sort);

  const handleSortFieldChange = useCallback(
    (nextSort: PersonListSort) => {
      applyPersonSort(nextSort, direction);
    },
    [applyPersonSort, direction],
  );

  const handleDirectionToggle = useCallback(() => {
    if (!directionEnabled) return;
    applyPersonSort(sort, togglePersonSortDirection(direction));
  }, [applyPersonSort, direction, directionEnabled, sort]);

  const handlePersonClick = useCallback(
    (person: PersonListItem) => {
      openCastDialog(
        person.id,
        person.name,
        getImageUrl(person.profile ?? null) || undefined,
        10001,
        { seedPerson: person },
      );
    },
    [openCastDialog],
  );

  useEffect(() => {
    warmCastDialogChunk();
  }, []);

  useEffect(() => {
    const element = heroTitleRef.current;
    if (!element) return;

    const navbarPx = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--navbar-height",
      ) || "66",
      10,
    );
    const topInset = navbarPx + STICKY_TOOLBAR_HEIGHT_PX;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroTitleInView(entry.isIntersecting);
      },
      { root: null, rootMargin: `-${topInset}px 0px 0px 0px`, threshold: 0 },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  useInfiniteScrollSentinel({
    loadMoreRef,
    hasNextPage: Boolean(hasNextPage),
    isFetchingNextPage,
    fetchNextPage,
    enabled: !isInitialLoading && !isError && people.length > 0,
  });

  return (
    <PageLayout showBanner={false} reserveTopPaddingWhenNoBanner={false}>
      <section className="relative z-10 pt-16 md:pt-20 bg-zinc-900 flex-1 w-full">
        <header
          ref={heroTitleRef}
          className="relative px-4 sm:px-6 md:px-16 pt-6 pb-4 text-center"
        >
          <h1 className="text-white text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none">
            Pornstars
          </h1>
          {isInitialLoading ? (
            <div
              className="mx-auto mt-3 h-4 w-28 rounded bg-zinc-800/70 animate-pulse sm:h-5 sm:w-32"
              aria-hidden="true"
            />
          ) : (
            totalCount > 0 && (
              <p className="text-zinc-400 text-sm sm:text-base mt-3">
                {totalCount.toLocaleString()} profiles
              </p>
            )
          )}
        </header>

        <div className="sticky top-[var(--navbar-height)] z-20 flex min-h-[68px] items-center px-4 sm:px-6 md:px-16 py-3 mb-6 md:mb-8 bg-zinc-900/95 backdrop-blur-sm transition duration-500">
          <div
            className={cn(
              "min-w-0 overflow-hidden transition-[opacity,width] duration-300 ease-out",
              heroTitleInView
                ? "w-0 opacity-0 pointer-events-none"
                : "w-auto opacity-100",
            )}
            aria-hidden={heroTitleInView}
          >
            <p className="text-white text-lg sm:text-xl md:text-[22px] lg:text-[30px] font-medium leading-none whitespace-nowrap">
              Pornstars
            </p>
            {isInitialLoading ? (
              <div
                className="mt-1 h-3.5 w-24 rounded bg-zinc-800/70 animate-pulse sm:h-4 sm:w-28"
                aria-hidden="true"
              />
            ) : (
              totalCount > 0 && (
                <p className="text-zinc-400 text-xs sm:text-sm mt-1 whitespace-nowrap">
                  {totalCount.toLocaleString()} profiles
                </p>
              )
            )}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <PersonSortDropdown
              sort={sort}
              onSortFieldChange={handleSortFieldChange}
              isOpen={sortDropdownOpen}
              onOpenChange={setSortDropdownOpen}
            />
            <PersonSortDirectionButton
              direction={direction}
              disabled={!directionEnabled}
              onToggle={handleDirectionToggle}
            />
          </div>
        </div>

        <div className="px-3 sm:px-5 md:px-10 lg:px-14 xl:px-16 pt-1 sm:pt-2 pb-20 sm:pb-24 md:pb-28 lg:pb-32">
          {isError && people.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-zinc-300 text-lg mb-2">
                Could not load performers right now.
              </p>
              <p className="text-zinc-500 text-sm mb-6 max-w-md mx-auto">
                {error instanceof Error
                  ? error.message
                  : "Check that the API is running and reachable."}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-5 py-2 rounded bg-white text-black text-sm font-medium hover:bg-zinc-200 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <PersonGrid
                people={people}
                onPersonClick={handlePersonClick}
                onCardHover={() => setSortDropdownOpen(false)}
                isLoading={isInitialLoading}
                isRefetching={isResultsRefetching}
                isFetchingNextPage={isFetchingNextPage}
                virtualize={people.length >= 48}
              />
              {hasNextPage ? (
                <div
                  ref={loadMoreRef}
                  className="h-px w-full"
                  aria-hidden="true"
                />
              ) : null}
            </>
          )}
        </div>
      </section>
    </PageLayout>
  );
}