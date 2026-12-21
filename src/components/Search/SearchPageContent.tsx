"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PageLayout from "@/components/Layout/PageLayout";
import MovieGrid, {
  MOVIE_ROW_GRID_SEARCH_GAP,
  movieRowGridClass,
} from "@/components/UI/MovieGrid";
import PersonGrid, {
  PERSON_ROW_GRID_COMPACT_CLASS,
} from "@/components/People/PersonGrid";
import QueryErrorState from "@/components/UI/QueryErrorState";
import {
  isGlobalSearchQueryEnabled,
  useGlobalSearch,
} from "@/hooks/api/useGlobalSearch";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import type { Movie, PersonListItem } from "@/types/movie";
import { getImageUrl } from "@/utils/movieHelpers";

const HOME_PATH = "/browse";

export default function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const { openInfoDialog, openCastDialog } = useDialogActions();

  const queryEnabled = isGlobalSearchQueryEnabled(query);

  useEffect(() => {
    if (!queryEnabled) {
      router.replace(HOME_PATH);
    }
  }, [queryEnabled, router]);

  const { data, isFetching, isError, isLoading, isPlaceholderData, refetch } =
    useGlobalSearch(query, {
      enabled: queryEnabled,
      keepPreviousData: false,
    });

  const contents = useMemo(() => data?.contents ?? [], [data?.contents]);
  const persons = useMemo(() => data?.persons ?? [], [data?.persons]);
  const scope = data?.scope;

  const showError = queryEnabled && isError && !isFetching;
  const awaitingResults =
    queryEnabled &&
    !isError &&
    (isLoading ||
      (isFetching && (isPlaceholderData || (contents.length === 0 && persons.length === 0))));

  const showContentsSkeleton =
    awaitingResults && scope?.contents !== false;
  const showPersonsSkeleton = awaitingResults && scope?.persons !== false;

  const resultsReady = Boolean(data) && !isPlaceholderData && !isLoading;
  const showContents = resultsReady && contents.length > 0;
  const showPersons = resultsReady && Boolean(scope?.persons) && persons.length > 0;
  const showEmpty =
    queryEnabled &&
    resultsReady &&
    !isFetching &&
    !isError &&
    contents.length === 0 &&
    persons.length === 0;

  const searchMovieColumns = 6;
  const searchMovieGridClass = movieRowGridClass(
    searchMovieColumns,
    MOVIE_ROW_GRID_SEARCH_GAP,
  );

  const handleMovieClick = useCallback(
    (movie: Movie) => {
      if (!movie.id) return;
      openInfoDialog(String(movie.id), 10000, { seedMovie: movie });
    },
    [openInfoDialog],
  );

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

  if (!queryEnabled) {
    return null;
  }

  return (
    <PageLayout showBanner={false}>
      <div className="px-3 sm:px-5 md:px-10 lg:px-14 xl:px-16 pt-1 sm:pt-2 pb-20 sm:pb-24 md:pb-28 lg:pb-32">
        <div className="space-y-6 sm:space-y-8">
          <h1 className="text-white text-lg sm:text-xl md:text-[22px] lg:text-[30px] font-medium leading-none">
            Results for &ldquo;{query}&rdquo;
          </h1>

          {showError ? (
              <QueryErrorState
                message="Search is temporarily unavailable."
                onRetry={() => void refetch()}
              />
            ) : showEmpty ? (
              <p className="text-center text-zinc-400 py-10 sm:py-12 text-base sm:text-lg md:text-xl">
                No results found
              </p>
            ) : null}

            {showContentsSkeleton || showContents ? (
              <section aria-label="Video results">
                <MovieGrid
                  movies={contents}
                  onMovieClick={handleMovieClick}
                  fullWidth
                  columns={searchMovieColumns}
                  gridClassName={searchMovieGridClass}
                  disableHover
                  eagerLoadCount={12}
                  isLoading={showContentsSkeleton}
                  loadingSkeletonCount={5}
                />
              </section>
            ) : null}

            {showPersonsSkeleton || showPersons ? (
              <section aria-label="Performer results">
                <PersonGrid
                  people={persons}
                  onPersonClick={handlePersonClick}
                  gridClassName={PERSON_ROW_GRID_COMPACT_CLASS}
                  eagerLoadCount={12}
                  isLoading={showPersonsSkeleton}
                  loadingSkeletonCount={5}
                />
              </section>
            ) : null}
        </div>
      </div>
    </PageLayout>
  );
}