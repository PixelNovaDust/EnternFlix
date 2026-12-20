"use client";

import type { ExploreDialogProps } from "@/types/components";
import { useRef, useEffect, useMemo, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import BaseDialog from "@/components/UI/BaseDialog";
import { DynamicDialogHeader as DialogHeader } from "@/utils/dynamicImports";

const MovieGrid = dynamic(() => import("@/components/UI/MovieGrid"), {
  ssr: false,
  loading: () => (
    <div
      className="min-h-[40vh] animate-pulse rounded-md bg-zinc-800/40"
      aria-hidden
    />
  ),
});

const PersonGrid = dynamic(() => import("@/components/People/PersonGrid"), {
  ssr: false,
  loading: () => (
    <div
      className="min-h-[32vh] animate-pulse rounded-md bg-zinc-800/40"
      aria-hidden
    />
  ),
});

import { useInfiniteDiscover } from "@/hooks/api/useMovies";
import { useInfiniteGlobalSearch } from "@/hooks/api/useInfiniteGlobalSearch";
import type { Movie, PersonListItem } from "@/types/movie";
import { siteConfig } from "@/config/site";
import { getImageUrl } from "@/utils/movieHelpers";
import type { GlobalSearchFilterParams } from "@/types/search";
import { showsPerformersInExploreFilters } from "@/utils/metadataExploreFilters";

interface DiscoverPageData {
  items: Movie[];
  page: number;
  hasNext: boolean;
  count: number;
}

const emptyFilters: GlobalSearchFilterParams = {};

export default function ExploreDialog({
  isOpen,
  title,
  movies: initialMovies,
  onClose,
  showBackButton = false,
  onMovieClick,
  onPersonClick,
  zIndex = 9999,
  discoverType,
  discoverContent = "all",
  isPaginationEnabled = false,
  searchFilters,
}: ExploreDialogProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const exploreScrollRef = useRef<HTMLDivElement>(null);
  const paginationLockRef = useRef(false);
  const [gridMounted, setGridMounted] = useState(false);

  const isSearchExplore = Boolean(searchFilters);
  const performersInExplore = showsPerformersInExploreFilters(searchFilters);

  useEffect(() => {
    if (!isOpen) {
      setGridMounted(false);
      return;
    }
    const id = requestAnimationFrame(() => setGridMounted(true));
    return () => cancelAnimationFrame(id);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const originalTitle = document.title;

    if (title) {
      document.title = `${title} | ${siteConfig.name}`;
    }

    return () => {
      document.title = originalTitle;
    };
  }, [isOpen, title]);

  const {
    data: paginatedData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isPaginationLoading,
  } = useInfiniteDiscover(
    discoverType || "latest",
    discoverContent,
    isOpen && isPaginationEnabled && !isSearchExplore,
  );

  const {
    data: searchData,
    fetchNextPage: fetchNextSearchPage,
    hasNextPage: hasNextSearchPage,
    isFetchingNextPage: isFetchingNextSearchPage,
    isLoading: isSearchLoading,
  } = useInfiniteGlobalSearch(searchFilters ?? emptyFilters, isOpen && isSearchExplore);

  const allMovies = useMemo(() => {
    if (isSearchExplore) {
      const pages = searchData?.pages ?? [];
      return pages.flatMap((page) => page.contents);
    }

    if (!isPaginationEnabled) {
      return initialMovies;
    }

    if (
      !paginatedData ||
      typeof paginatedData !== "object" ||
      !("pages" in paginatedData)
    ) {
      return initialMovies || [];
    }

    const pages = paginatedData.pages;
    if (!Array.isArray(pages) || pages.length === 0) {
      return initialMovies || [];
    }

    return pages.flatMap((page) => {
      if (!page || typeof page !== "object" || !("items" in page)) {
        return [];
      }
      const itemsArray = (page as DiscoverPageData).items;
      return Array.isArray(itemsArray) ? itemsArray : [];
    });
  }, [paginatedData, initialMovies, isPaginationEnabled, isSearchExplore, searchData]);

  const allPersons = useMemo(() => {
    if (!isSearchExplore) return [];
    const pages = searchData?.pages ?? [];
    return pages.flatMap((page) => page.persons);
  }, [isSearchExplore, searchData]);

  const searchScope = searchData?.pages?.[0]?.scope;

  const showPersonResults = Boolean(
    isSearchExplore &&
      performersInExplore &&
      searchScope?.persons &&
      allPersons.length > 0,
  );
  const showContentResults = Boolean(
    !isSearchExplore || (searchScope?.contents && allMovies.length > 0),
  );

  const effectiveHasNext = isSearchExplore ? hasNextSearchPage : hasNextPage;
  const effectiveFetchingNext = isSearchExplore
    ? isFetchingNextSearchPage
    : isFetchingNextPage;
  const effectiveLoading = isSearchExplore ? isSearchLoading : isPaginationLoading;

  useEffect(() => {
    const element = loadMoreRef.current;
  const paginationOn =
      isPaginationEnabled || isSearchExplore;
    if (
      !element ||
      !paginationOn ||
      !effectiveHasNext ||
      effectiveFetchingNext ||
      effectiveLoading
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          effectiveHasNext &&
          !effectiveFetchingNext &&
          !paginationLockRef.current
        ) {
          paginationLockRef.current = true;
          const next = isSearchExplore ? fetchNextSearchPage : fetchNextPage;
          next().finally(() => {
            paginationLockRef.current = false;
          });
        }
      },
      {
        rootMargin: "0px 0px 240px 0px",
        threshold: 0,
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [
    effectiveHasNext,
    effectiveFetchingNext,
    fetchNextPage,
    fetchNextSearchPage,
    isPaginationEnabled,
    isSearchExplore,
    effectiveLoading,
  ]);

  const handlePersonClick = useCallback(
    (person: PersonListItem) => {
      onPersonClick?.(
        person.id,
        person.name,
        getImageUrl(person.profile ?? null) || undefined,
      );
    },
    [onPersonClick],
  );

  return (
    <BaseDialog
      isOpen={isOpen}
      onClose={onClose}
      zIndex={zIndex}
      ariaLabel={`${title} collection`}
      contentAlignment="start"
      className="w-[98vw] sm:w-[96vw] md:w-[94vw] lg:w-[92vw] xl:w-[90vw] max-w-[1600px] relative min-h-[90vh]"
    >
      {({ handleClose }) => (
        <div className="relative flex flex-col">
          <DialogHeader
            title={title}
            onClose={handleClose}
            onBack={showBackButton ? handleClose : undefined}
            showBackButton={showBackButton}
            variant="default"
          />
          <div
            ref={exploreScrollRef}
            className="max-h-[calc(90vh-4.5rem)] overflow-y-auto px-6 sm:px-10 md:px-14 lg:px-16 xl:px-20 no-scrollbar"
          >
            {gridMounted ? (
              <div className="space-y-8 pb-6">
                {showContentResults ? (
                  <MovieGrid
                    movies={allMovies}
                    onMovieClick={onMovieClick}
                    columns={4}
                    fullWidth
                    disableHover
                    disableAnimation
                    virtualize={
                      isSearchExplore ? allMovies.length > 24 : isPaginationEnabled
                    }
                    scrollElementRef={exploreScrollRef}
                    isLoading={
                      (isPaginationEnabled || isSearchExplore) &&
                      effectiveLoading &&
                      allMovies.length === 0 &&
                      !showPersonResults
                    }
                  />
                ) : null}
                {showPersonResults ? (
                  <section aria-label="Performers">
                    <PersonGrid
                      people={allPersons}
                      onPersonClick={handlePersonClick}
                      eagerLoadCount={12}
                      virtualize={allPersons.length > 24}
                    />
                  </section>
                ) : null}
                {!effectiveLoading &&
                isSearchExplore &&
                allMovies.length === 0 &&
                allPersons.length === 0 ? (
                  <p className="py-12 text-center text-zinc-400">No results found</p>
                ) : null}
              </div>
            ) : (
              <div
                className="min-h-[40vh] animate-pulse rounded-md bg-zinc-800/40"
                aria-hidden
              />
            )}
            {gridMounted && (isPaginationEnabled || isSearchExplore) && effectiveHasNext && (
              <div ref={loadMoreRef} className="h-10" aria-hidden="true" />
            )}
            {gridMounted && (isPaginationEnabled || isSearchExplore) && effectiveFetchingNext && (
              <p className="pb-6 text-center text-sm text-zinc-400">
                Loading more...
              </p>
            )}
          </div>
        </div>
      )}
    </BaseDialog>
  );
}