export const queryKeys = {
  title: (id: string) => ["title", id] as const,
  person: (id: string) => ["person", id] as const,
  socialPlatform: (id: string) => ["socialPlatform", id] as const,
  playback: (
    contentType: string,
    contentId: string,
    seasonId?: string | null,
    episodeId?: string | null,
  ) =>
    [
      "playback",
      contentType,
      contentId,
      seasonId ?? null,
      episodeId ?? null,
    ] as const,

  search: (
    query: string,
    scope: "all" | "movie" | "tv" | "people" = "all",
    sort: string = "recent",
  ) => ["search", query, scope, sort] as const,
  globalSearch: (query: string, page: number = 1, size: number = 20) =>
    ["globalSearch", query, page, size] as const,
  globalSearchFilters: (
    filters: import("@/types/search").GlobalSearchFilterParams,
  ) => ["globalSearchFilters", filters] as const,
  searchSuggest: (query: string, scope: string = "all") =>
    ["searchSuggest", query, scope] as const,
  personsSearch: (
    query: string,
    sort: string = "alphabetical",
    direction: "asc" | "desc" = "asc",
  ) => ["personsSearch", query, sort, direction] as const,

  banner: (type: string) => ["banner", type] as const,
  discover: (type: string, content: string) =>
    ["discover", type, content] as const,
  discoverInfinite: (type: string, content: string, sort: string = "") =>
    ["discoverInfinite", type, content, sort] as const,
  taxonomies: ["taxonomies"] as const,
} as const;
