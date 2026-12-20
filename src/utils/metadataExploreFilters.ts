import type {
  GlobalSearchFilterParams,
  MetadataExploreKind,
} from "@/types/search";
import { toSlug } from "@/utils/slug";

export function slugForMetadataLabel(label: string, slugHint?: string): string {
  const fromHint = slugHint?.trim();
  if (fromHint) return fromHint;
  return toSlug(label) || label.trim().toLowerCase();
}

const PORNSTAR_LABEL = /^pornstar$/i;

export function isPornstarLabel(label: string): boolean {
  return PORNSTAR_LABEL.test(label.trim());
}

/** Hide duplicate "Pornstar" on roles/tags; keep it under categories/specialties only. */
export function omitPornstarLabel(values: readonly string[]): string[] {
  return values.filter((value) => !isPornstarLabel(value));
}

/** Studio (and similar title facets) should not show performer grids in explore. */
export function isContentsOnlyExploreFilters(
  filters: GlobalSearchFilterParams | undefined,
): boolean {
  return Boolean(filters?.studio);
}

/** Cast metadata explore shows performer hits only for these facets. */
export function showsPerformersInExploreFilters(
  filters: GlobalSearchFilterParams | undefined,
): boolean {
  return Boolean(filters?.category || filters?.specialty);
}

export function globalSearchFiltersForMetadata(
  label: string,
  kind: MetadataExploreKind,
  slugHint?: string,
): GlobalSearchFilterParams {
  const slug = slugForMetadataLabel(label, slugHint);

  switch (kind) {
    case "genres":
      return { genre: slug };
    case "tags":
      return { taxonomy: slug };
    case "studios":
      return { studio: slug };
    case "categories":
      return { category: slug };
    case "specialties":
      return { specialty: slug };
    case "roles":
    case "person-tags":
    case "known-for":
      return { q: label.trim() };
    default:
      return { taxonomy: slug };
  }
}