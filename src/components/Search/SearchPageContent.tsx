"use client";

import { useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import PageLayout from "@/components/Layout/PageLayout";
import MovieGrid, {
  MOVIE_ROW_GRID_SEARCH_GAP,
  movieRowGridClass,
} from "@/components/UI/MovieGrid";
import PersonGrid, {
  PERSON_ROW_GRID_COMPACT_CLASS,
} from "@/components/People/PersonGrid";
import { useGlobalSearch } from "@/hooks/api/useGlobalSearch";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import type { Movie, PersonListItem } from "@/types/movie";
import { getImageUrl } from "@/utils/movieHelpers";

export default function SearchPageContent() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const { openInfoDialog, openCastDialog } = useDialogActions();

  const { data, isFetching, isError } = useGlobalSearch(query, {
    enabled: query.length > 0,
  });

  const contents = useMemo(() => data?.contents ?? [], [data?.contents]);
  const persons = useMemo(() => data?.persons ?? [], [data?.persons]);
  const showPersons = Boolean(data?.scope.persons) && persons.length > 0;
  const showContents = contents.length > 0;
  const showEmpty =
    query.length > 0 && !isFetching && !isError && !showPersons && !showContents;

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

  return (
    <PageLayout showBanner={false}>
      <div className="px-3 sm:px-5 md:px-10 lg:px-14 xl:px-16 pt-1 sm:pt-2 pb-20 sm:pb-24 md:pb-28 lg:pb-32">
        {query.length === 0 ? null : (
          <div className="space-y-6 sm:space-y-8">
            <h1 className="text-white text-lg sm:text-xl md:text-[22px] lg:text-[30px] font-medium leading-none">
              Results for &ldquo;{query}&rdquo;
            </h1>

            {isFetching ? (
              <p className="text-zinc-400 text-sm" role="status">
                Searching…
              </p>
            ) : null}

            {isError ? (
              <p className="text-zinc-400 text-sm" role="alert">
                Search is unavailable right now. Try again in a moment.
              </p>
            ) : null}

            {showEmpty ? (
              <p className="text-center text-zinc-400 py-10 sm:py-12 text-base sm:text-lg md:text-xl">
                No results found
              </p>
            ) : null}

            {showContents ? (
              <section aria-label="Video results">
                <MovieGrid
                  movies={contents}
                  onMovieClick={handleMovieClick}
                  fullWidth
                  columns={searchMovieColumns}
                  gridClassName={searchMovieGridClass}
                  disableHover
                  eagerLoadCount={12}
                />
              </section>
            ) : null}

            {showPersons ? (
              <section aria-label="Performer results">
                <PersonGrid
                  people={persons}
                  onPersonClick={handlePersonClick}
                  gridClassName={PERSON_ROW_GRID_COMPACT_CLASS}
                  eagerLoadCount={12}
                />
              </section>
            ) : null}
          </div>
        )}
      </div>
    </PageLayout>
  );
}