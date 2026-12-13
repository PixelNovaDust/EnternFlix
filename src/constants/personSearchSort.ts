export type PersonListSort = "alphabetical" | "recent" | "latest";
export type PersonSortDirection = "asc" | "desc";

export const PERSON_SORT_GROUPS: ReadonlyArray<{
  sort: PersonListSort;
  label: string;
  supportsDirection: boolean;
}> = [
  { sort: "alphabetical", label: "Name", supportsDirection: true },
  { sort: "recent", label: "Recent", supportsDirection: true },
  { sort: "latest", label: "Latest", supportsDirection: true },
];

export function personSortSupportsDirection(sort: PersonListSort): boolean {
  return (
    PERSON_SORT_GROUPS.find((group) => group.sort === sort)?.supportsDirection ??
    false
  );
}

export function togglePersonSortDirection(
  direction: PersonSortDirection,
): PersonSortDirection {
  return direction === "asc" ? "desc" : "asc";
}

const PERSON_LIST_SORTS = new Set<PersonListSort>([
  "alphabetical",
  "recent",
  "latest",
]);

export function isPersonListSort(value: string | null): value is PersonListSort {
  return value !== null && PERSON_LIST_SORTS.has(value as PersonListSort);
}

export function parsePersonListSortFromParams(
  searchParams: Pick<URLSearchParams, "get">,
): { sort: PersonListSort; direction: PersonSortDirection } {
  const legacy = searchParams.get("sort");
  if (legacy && legacy.includes("_")) {
    return migrateLegacyPersonSort(legacy);
  }

  const sortParam = searchParams.get("sort");
  const directionParam = searchParams.get("direction");

  const sort: PersonListSort = isPersonListSort(sortParam)
    ? sortParam
    : "alphabetical";
  const direction: PersonSortDirection =
    directionParam === "desc" ? "desc" : "asc";

  return { sort, direction };
}

function migrateLegacyPersonSort(legacy: string): {
  sort: PersonListSort;
  direction: PersonSortDirection;
} {
  switch (legacy) {
    case "alphabetical_desc":
      return { sort: "alphabetical", direction: "desc" };
    case "recentlyCreated":
      return { sort: "recent", direction: "desc" };
    case "recentlyCreated_asc":
      return { sort: "recent", direction: "asc" };
    case "recentlyUpdated":
      return { sort: "latest", direction: "desc" };
    case "recentlyUpdated_asc":
      return { sort: "latest", direction: "asc" };
    default:
      return { sort: "alphabetical", direction: "asc" };
  }
}

export function getPersonSortGroupLabel(sort: PersonListSort): string {
  return (
    PERSON_SORT_GROUPS.find((group) => group.sort === sort)?.label ?? "Name"
  );
}

export function buildPersonSortSearchParams(
  sort: PersonListSort,
  direction: PersonSortDirection,
  current?: URLSearchParams,
): URLSearchParams {
  const params = new URLSearchParams(current?.toString() ?? "");

  if (sort === "alphabetical" && direction === "asc") {
    params.delete("sort");
    params.delete("direction");
    return params;
  }

  params.set("sort", sort);
  params.set("direction", direction);
  return params;
}