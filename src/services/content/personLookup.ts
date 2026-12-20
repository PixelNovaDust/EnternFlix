import type { PersonListItem } from "@/types/movie";
import { fetchGlobalSearch } from "@/services/content/globalSearch";

export async function findPersonByName(
  name: string,
): Promise<PersonListItem | null> {
  const query = name.trim();
  if (!query) return null;

  const result = await fetchGlobalSearch({ q: query, page: 1, size: 10 });
  const people = result.persons;
  const exact = people.find(
    (person) => person.name.toLowerCase() === query.toLowerCase(),
  );
  return exact ?? people[0] ?? null;
}
