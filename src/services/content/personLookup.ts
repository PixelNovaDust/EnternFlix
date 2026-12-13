import customAxios from "@/lib/api/customAxios";
import requests from "@/lib/api/request";
import type { ApiResponse } from "@/types/api";
import type { PersonListItem } from "@/types/movie";
import {
  normalizePersonListItem,
  type PublicPersonListItem,
} from "@/services/content/personAdapter";

export async function findPersonByName(
  name: string,
): Promise<PersonListItem | null> {
  const query = name.trim();
  if (!query) return null;

  const { data } = await customAxios.get<ApiResponse<PublicPersonListItem[]>>(
    requests.fetchPersonsSearch(query, {
      sort: "alphabetical",
      direction: "asc",
      page: 1,
      size: 10,
    }),
  );

  const people = (Array.isArray(data.data) ? data.data : []).map(
    normalizePersonListItem,
  );
  const exact = people.find(
    (person) => person.name.toLowerCase() === query.toLowerCase(),
  );
  return exact ?? people[0] ?? null;
}
