import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { Person } from "@/types/movie";
import type { ApiResponse } from "@/types/api";
import {
  normalizePerson,
  type PublicPerson,
} from "@/services/content/personAdapter";

export type PersonDetailData = Person & { seededFromList?: boolean };

export function isPersonDetailReady(
  data: PersonDetailData | undefined,
): data is PersonDetailData {
  return Boolean(data && !data.seededFromList);
}

export function personDetailFromListItem(
  item: import("@/types/movie").PersonListItem,
): PersonDetailData {
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    verified: item.verified,
    profile: item.profile ?? null,
    backdrop: null,
    seededFromList: true,
  };
}

export async function fetchPersonData(
  personId: string,
  signal?: AbortSignal,
): Promise<PersonDetailData> {
  if (!personId) {
    throw new Error("Person ID is required");
  }
  const response = await customAxios.get<ApiResponse<PublicPerson>>(
    requests.fetchPersonById(personId),
    { signal },
  );
  if (!response.data.data) {
    throw new Error("Person not found");
  }
  return normalizePerson(response.data.data);
}