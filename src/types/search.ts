import type { PaginationMeta } from "@/types/api";
import type { PublicContent } from "@/services/content/contentAdapter";
import type { PublicPersonListItem } from "@/services/content/personAdapter";

export interface GlobalSearchScopeFlags {
  persons: boolean;
  contents: boolean;
}

export interface GlobalSearchBucket<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface PublicGlobalSearchResponse {
  scope: GlobalSearchScopeFlags;
  persons: GlobalSearchBucket<PublicPersonListItem>;
  contents: GlobalSearchBucket<PublicContent>;
}

export interface SearchSuggestItem {
  type: "person" | "content";
  id: number | string;
  slug: string;
  label: string;
  image?: string | null;
}

/** Query params for `GET /search` (global OpenSearch). */
export interface GlobalSearchFilterParams {
  q?: string;
  category?: string;
  specialty?: string;
  genre?: string;
  taxonomy?: string;
  studio?: string;
  person?: string;
  contentType?: string;
  sort?: string;
  direction?: "asc" | "desc";
}

export type MetadataExploreKind =
  | "genres"
  | "tags"
  | "studios"
  | "categories"
  | "specialties"
  | "roles"
  | "person-tags"
  | "known-for";