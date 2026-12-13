export type TaxonomyType = "genres" | "tags" | "categories" | "specialties";

export type TaxonomySection = "tv" | "movies" | "scenes";

export interface TaxonomiesData {
  specialties: string[];
  categories: string[];
  genres: string[];
  tags: string[];
}

export type TaxonomiesResponse =
  import("@/types/api").ApiResponse<TaxonomiesData>;

export const TAXONOMY_TYPES: readonly TaxonomyType[] = [
  "genres",
  "tags",
  "categories",
  "specialties",
] as const;

export const TAXONOMY_TYPE_LABELS: Record<TaxonomyType, string> = {
  genres: "Genres",
  tags: "Tags",
  categories: "Categories",
  specialties: "Specialties",
};
