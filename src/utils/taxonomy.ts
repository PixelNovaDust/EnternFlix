import {
  BROWSE_SCOPE_TO_BANNER,
  playbackScopeToMediaPathFolder,
  type WatchRouteScope,
} from "@/constants/contentTypes";
import type { GlobalSearchFilterParams } from "@/types/search";
import type { TaxonomySection, TaxonomyType } from "@/types/taxonomy";
import { TAXONOMY_TYPES } from "@/types/taxonomy";
import { toSlug } from "@/utils/slug";

export function isTaxonomyType(value: string): value is TaxonomyType {
  return (TAXONOMY_TYPES as readonly string[]).includes(value);
}

export function isTaxonomySection(value: string): value is TaxonomySection {
  return value === "tv" || value === "movies" || value === "scenes";
}

export function contentTypeFromSection(
  section: TaxonomySection,
): WatchRouteScope {
  if (section === "movies") return "movie";
  if (section === "scenes") return "scene";
  return "tv";
}

export function sectionFromContentType(
  contentType: WatchRouteScope,
): TaxonomySection {
  return playbackScopeToMediaPathFolder(contentType);
}

export function sectionLabel(section: TaxonomySection): string {
  if (section === "movies") return "Movies";
  if (section === "scenes") return "Scenes";
  return "TV Shows";
}

export function sectionBrowseHref(section: TaxonomySection): string {
  if (section === "movies") return "/browse/movies";
  if (section === "scenes") return "/browse/scenes";
  return "/browse/tv-shows";
}

export function isPersonTaxonomyType(type: TaxonomyType): boolean {
  return type === "categories" || type === "specialties";
}

export function buildTaxonomyPath(
  section: TaxonomySection,
  type: TaxonomyType,
  nameOrSlug: string,
): string {
  return `/${section}/${type}/${toSlug(nameOrSlug)}`;
}

export function matchesTaxonomyValue(
  values: Array<string | { id?: string; name?: string }> | undefined,
  slug: string,
): boolean {
  if (!values?.length) return false;
  return values.some((value) => {
    if (typeof value === "string") {
      return toSlug(value) === slug;
    }
    const idSlug = value.id ? toSlug(value.id) : "";
    const nameSlug = value.name ? toSlug(value.name) : "";
    return idSlug === slug || nameSlug === slug;
  });
}

/** OpenSearch filters for `/movies|tv|scenes/{type}/{slug}` collection pages. */
export function taxonomyPageSearchFilters(
  section: TaxonomySection,
  taxonomyType: TaxonomyType,
  taxonomySlug: string,
): GlobalSearchFilterParams {
  const contentType = BROWSE_SCOPE_TO_BANNER[contentTypeFromSection(section)];

  switch (taxonomyType) {
    case "genres":
      return { genre: taxonomySlug, contentType };
    case "tags":
      return { taxonomy: taxonomySlug, contentType };
    case "categories":
      return { category: taxonomySlug, contentType };
    case "specialties":
      return { specialty: taxonomySlug, contentType };
    default:
      return { contentType };
  }
}

export function resolveTaxonomyLabel(
  values: string[] | undefined,
  slug: string,
): string {
  const match = values?.find((value) => toSlug(value) === slug);
  if (match) return match;
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
