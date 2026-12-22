"use client";

import type { ExploreDialogProps } from "@/types/components";
import { useRef, useEffect, useMemo, useState, useCallback } from "react";
import BaseDialog from "@/components/UI/BaseDialog";
import MovieGrid from "@/components/UI/MovieGrid";
import MovieGridSkeleton from "@/components/UI/MovieGridSkeleton";
import PersonGrid from "@/components/People/PersonGrid";
import QueryErrorState from "@/components/UI/QueryErrorState";
import { DynamicDialogHeader as DialogHeader } from "@/utils/dynamicImports";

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
  const dialogScrollRef = useRef<HTMLDivElement>(null);
  const paginationLockRef = useRef(false);
  const [gridMounted, setGridMounted] = useState(false);

  const isSearchExplore = Boolean(searchFilters);
  const isDiscoverTwentyCap =
    !isSearchExplore &&
    (discoverType === "recent" || discoverType === "latest");
  const performersInExplore = showsPerformersInExploreFilters(searchFilters);

  useEffect(() => {
    if (!isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset deferred grid mount when dialog closes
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
    isError: isPaginationError,
    refetch: refetchPaginated,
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
    isError: isSearchError,
    refetch: refetchSearch,
  } = useInfiniteGlobalSearch(searchFilters ?? emptyFilters, isOpen && isSearchExplore);

  const allMovies = useMemo(() => {
    if (isSearchExplore) {
      const pages = searchData?.pages ?? [];
      return pages.flatMap((page) => page.contents);
    }

    if (!isPaginationEnabled) {
      return (initialMovies || []).slice(0, 20);
    }

    if (
      !paginatedData ||
      typeof paginatedData !== "object" ||
      !("pages" in paginatedData)
    ) {
      return (initialMovies || []).slice(0, 20);
    }

    const pages = paginatedData.pages;
    if (!Array.isArray(pages) || pages.length === 0) {
      return (initialMovies || []).slice(0, 20);
    }

    const flattened = pages.flatMap((page) => {
      if (!page || typeof page !== "object" || !("items" in page)) {
        return [];
      }
      const itemsArray = (page as DiscoverPageData).items;
      return Array.isArray(itemsArray) ? itemsArray : [];
    });
    return isDiscoverTwentyCap ? flattened.slice(0, 20) : flattened;
  }, [paginatedData, initialMovies, isPaginationEnabled, isSearchExplore, searchData, isDiscoverTwentyCap]);

  const allPersons = useMemo(() => {
    if (!isSearchExplore) return [];
    const pages = searchData?.pages ?? [];
    return pages.flatMap((page) => page.persons);
  }, [isSearchExplore, searchData]);

  const searchScope = searchData?.pages?.[0]?.scope;

  const effectiveHasNext = isSearchExplore
    ? hasNextSearchPage
    : isDiscoverTwentyCap
      ? false
      : hasNextPage;
  const effectiveFetchingNext = isSearchExplore
    ? isFetchingNextSearchPage
    : isFetchingNextPage;
  const effectiveLoading = isSearchExplore ? isSearchLoading : isPaginationLoading;
  const effectiveError = isSearchExplore ? isSearchError : isPaginationError;
  const effectiveRefetch = isSearchExplore ? refetchSearch : refetchPaginated;
  const showExploreError =
    (isPaginationEnabled || isSearchExplore) &&
    effectiveError &&
    !effectiveLoading &&
    allMovies.length === 0 &&
    allPersons.length === 0;

  const personsExpectedInSearchExplore =
    isSearchExplore &&
    performersInExplore &&
    searchScope?.persons !== false;
  const showPersonResults = Boolean(
    personsExpectedInSearchExplore &&
      (allPersons.length > 0 ||
        (effectiveLoading && allPersons.length === 0)),
  );
  const showContentResults = Boolean(
    !isSearchExplore ||
      ((searchScope?.contents ?? true) &&
        (allMovies.length > 0 ||
          (effectiveLoading && allMovies.length === 0))),
  );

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
      scrollContainerRef={dialogScrollRef}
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
          <div className="px-6 sm:px-10 md:px-14 lg:px-16 xl:px-20">
            {gridMounted ? (
              <div className="space-y-8 pb-6">
                {showExploreError ? (
                  <QueryErrorState
                    message="Could not load this collection right now."
                    onRetry={() => void effectiveRefetch()}
                  />
                ) : null}
                {!showExploreError && showContentResults ? (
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
                    scrollElementRef={dialogScrollRef}
                    isLoading={
                      (isPaginationEnabled || isSearchExplore) &&
                      effectiveLoading &&
                      allMovies.length === 0 &&
                      !showPersonResults
                    }
                    loadingSkeletonCount={3}
                  />
                ) : null}
                {showPersonResults ? (
                  <section aria-label="Performers">
                    <PersonGrid
                      people={allPersons}
                      onPersonClick={handlePersonClick}
                      eagerLoadCount={12}
                      virtualize={allPersons.length > 24}
                      scrollElementRef={dialogScrollRef}
                      isLoading={
                        isSearchExplore &&
                        effectiveLoading &&
                        allPersons.length === 0
                      }
                      loadingSkeletonCount={3}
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
              <MovieGridSkeleton columns={4} fullWidth skeletonCount={3} />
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