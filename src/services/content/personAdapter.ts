import type { Person, PersonListItem } from "@/types/movie";

export interface PublicPersonListItem {
  id: number | string;
  slug: string;
  name: string;
  verified: boolean;
  profile?: string | null;
}

export type PublicPerson = Omit<Person, "id"> & { id: number | string };

export function normalizePersonListItem(
  person: PublicPersonListItem,
): PersonListItem {
  return { ...person, id: String(person.id) };
}

export function normalizePerson(person: PublicPerson): Person {
  return { ...person, id: String(person.id) };
}
