"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import AppLink from "@/components/UI/AppLink";
import PageLayout from "@/components/Layout/PageLayout";
import MovieGrid from "@/components/UI/MovieGrid";
import QueryErrorState from "@/components/UI/QueryErrorState";
import { useTaxonomies } from "@/hooks/api/useTaxonomies";
import { useInfiniteGlobalSearch } from "@/hooks/api/useInfiniteGlobalSearch";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import type { TaxonomySection, TaxonomyType } from "@/types/taxonomy";
import type { Movie } from "@/types/movie";
import {
  resolveTaxonomyLabel,
  sectionBrowseHref,
  sectionLabel,
  taxonomyPageSearchFilters,
} from "@/utils/taxonomy";

const TAXONOMY_SINGULAR: Record<TaxonomyType, string> = {
  categories: "category",
  specialties: "specialty",
  genres: "genre",
  tags: "tag",
};

interface TaxonomyPageContentProps {
  section: TaxonomySection;
  taxonomyType: TaxonomyType;
  taxonomySlug: string;
}

export default function TaxonomyPageContent({
  section,
  taxonomyType,
  taxonomySlug,
}: TaxonomyPageContentProps) {
  const { data: taxonomies } = useTaxonomies();
  const { openInfoDialog } = useDialogActions();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const title = resolveTaxonomyLabel(
    taxonomies?.[taxonomyType],
    taxonomySlug,
  );

  const searchFilters = useMemo(
    () => taxonomyPageSearchFilters(section, taxonomyType, taxonomySlug),
    [section, taxonomyType, taxonomySlug],
  );

  const {
    data: searchData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useInfiniteGlobalSearch(searchFilters, true);

  const movies = useMemo(() => {
    const pages = searchData?.pages ?? [];
    return pages.flatMap((page) => page.contents);
  }, [searchData]);

  const handleMovieClick = useCallback(
    (movie: Movie) => {
      if (!movie.id) return;
      openInfoDialog(String(movie.id), 10000, { seedMovie: movie });
    },
    [openInfoDialog],
  );

  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "0px 0px 240px 0px", threshold: 0 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, movies.length]);

  const showError = movies.length === 0 && isError && !isFetching;
  const showGridSkeleton =
    movies.length === 0 && isLoading && !isError;

  return (
    <PageLayout showBanner={false} reserveTopPaddingWhenNoBanner={false}>
      <section className="relative z-10 pt-16 md:pt-[72px] pb-8 md:pb-12 bg-zinc-900 min-h-screen">
        <div className="sticky top-16 md:top-[72px] z-20 flex min-h-[68px] items-center px-4 sm:px-6 md:px-16 py-3 bg-zinc-900 transition duration-500">
          <div className="flex items-center gap-2 text-white/70 min-w-0">
            <AppLink
              href={sectionBrowseHref(section)}
              className="text-zinc-400 text-[13px] md:text-[16px] font-normal leading-none hover:text-zinc-200 transition-colors shrink-0"
            >
              {sectionLabel(section)}
            </AppLink>
            <span className="text-zinc-400 text-[13px] md:text-[16px] font-normal leading-none shrink-0">
              &gt;
            </span>
            <h1 className="text-white text-lg sm:text-xl md:text-[22px] lg:text-[30px] font-medium leading-none truncate">
              {title}
            </h1>
          </div>
        </div>

        <div className="px-4 sm:px-6 md:px-16">
          {showError ? (
            <QueryErrorState
              message="Could not load titles right now."
              onRetry={() => void refetch()}
            />
          ) : !showGridSkeleton && movies.length === 0 ? (
            <p className="py-12 text-center text-zinc-400 text-sm">
              No titles found for this {TAXONOMY_SINGULAR[taxonomyType] ?? taxonomyType}.
            </p>
          ) : null}

          {!showError ? (
            <MovieGrid
              movies={movies}
              onMovieClick={handleMovieClick}
              columns={6}
              fullWidth
              virtualize={movies.length > 24}
              isLoading={showGridSkeleton}
              loadingSkeletonCount={5}
            />
          ) : null}

          {hasNextPage ? (
            <div ref={loadMoreRef} className="h-10" aria-hidden="true" />
          ) : null}

          {isFetchingNextPage ? (
            <p className="pb-6 text-center text-sm text-zinc-400">
              Loading more…
            </p>
          ) : null}
        </div>
      </section>
    </PageLayout>
  );
}