import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/queryKeys";
import {
  fetchPersonData,
  personDetailFromListItem,
  type PersonDetailData,
} from "@/services/content/personContent";
import type { PersonListItem } from "@/types/movie";
import { warmCastDialogBackdrop } from "@/lib/images/warmRemoteImage";
import { logger } from "@/lib/logger/logger";

const LIST_PREFETCH_CONCURRENCY = 3;
/** Max full person API calls from list scroll (rest use hover prefetch). */
export const LIST_PERSON_FULL_PREFETCH_CAP = 12;

export function warmCastDialogChunk(): void {
  void import("@/components/Dialogs/CastDialog");
}

export function loadPersonDetailIntoCache(
  queryClient: QueryClient,
  personId: string,
  options?: { fromListBatch?: boolean },
): Promise<void> {
  if (!personId) return Promise.resolve();

  const queryKey = queryKeys.person(personId);
  const existing = queryClient.getQueryData<PersonDetailData>(queryKey);
  if (existing && !existing.seededFromList) return Promise.resolve();

  const cachedQuery = queryClient.getQueryCache().find({ queryKey });
  if (cachedQuery?.state.fetchStatus === "fetching") return Promise.resolve();

  return queryClient
    .prefetchQuery({
      queryKey,
      // Seeded list placeholders are written via setQueryData (marked fresh),
      // so force staleTime=0 to hydrate full profile while still deduplicating.
      staleTime: existing?.seededFromList ? 0 : 1000 * 60 * 5,
      queryFn: async ({ signal }) => {
        try {
          const full = await fetchPersonData(personId, signal);
          warmCastDialogBackdrop(full.backdrop, full.profile, {
            fromListBatch: options?.fromListBatch,
          });
          return full;
        } catch (err: unknown) {
          logger.debug("[prefetch] person detail failed", personId, err);
          throw err;
        }
      },
    })
    .catch(() => {});
}

export function seedPersonQueryCache(
  queryClient: QueryClient,
  personId: string,
  person: PersonListItem,
): void {
  if (!personId) return;

  const queryKey = queryKeys.person(personId);
  const existing = queryClient.getQueryData<PersonDetailData>(queryKey);

  warmCastDialogChunk();

  if (existing && !existing.seededFromList) {
    return;
  }

  if (!existing) {
    queryClient.setQueryData(queryKey, personDetailFromListItem(person));
  }

  loadPersonDetailIntoCache(queryClient, personId);
}

/** Person API + lazy cast dialog chunk before open. */
export function prefetchPersonDetail(
  queryClient: QueryClient,
  personId: string,
): void {
  loadPersonDetailIntoCache(queryClient, personId);
  warmCastDialogChunk();
}

/** After the performers list loads, seed rows and fetch full profiles in the background. */
export function prefetchPersonListDetails(
  queryClient: QueryClient,
  people: PersonListItem[],
  options?: { maxFullFetches?: number },
): void {
  if (people.length === 0) return;

  const maxFullFetches =
    options?.maxFullFetches ?? LIST_PERSON_FULL_PREFETCH_CAP;
  const cappedPeople = people.slice(0, maxFullFetches);

  warmCastDialogChunk();

  const idsToFetch: string[] = [];

  for (const person of cappedPeople) {
    if (!person.id) continue;
    const queryKey = queryKeys.person(person.id);
    const existing = queryClient.getQueryData<PersonDetailData>(queryKey);
    if (existing && !existing.seededFromList) continue;

    if (!existing) {
      queryClient.setQueryData(queryKey, personDetailFromListItem(person));
    }

    const cachedQuery = queryClient.getQueryCache().find({ queryKey });
    if (cachedQuery?.state.fetchStatus === "fetching") continue;
    idsToFetch.push(person.id);
  }

  if (idsToFetch.length === 0) return;

  let index = 0;
  let inFlight = 0;

  const pump = () => {
    while (inFlight < LIST_PREFETCH_CONCURRENCY && index < idsToFetch.length) {
      const personId = idsToFetch[index++];
      inFlight++;
      void loadPersonDetailIntoCache(queryClient, personId, {
        fromListBatch: true,
      }).finally(() => {
        inFlight--;
        pump();
      });
    }
  };

  pump();
}