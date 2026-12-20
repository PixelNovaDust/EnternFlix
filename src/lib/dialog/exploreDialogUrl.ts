import type { DialogState } from "@/hooks/ui/useDialogManager";
import type { GlobalSearchFilterParams } from "@/types/search";

const EXPLORE_QUERY_KEY = "explore";

export { EXPLORE_QUERY_KEY };

function decodeExploreToken(token: string): string {
  try {
    return decodeURIComponent(token);
  } catch {
    return token;
  }
}

function humanizeSlug(slug: string): string {
  const decoded = decodeExploreToken(slug);
  if (!decoded.includes("-")) return decoded;
  return decoded
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Maps the top explore layer to a shareable `?explore=` value. */
export function serializeExploreDialogToQuery(
  dialog: DialogState,
): string | null {
  if (dialog.type !== "explore" || !dialog.isOpen) return null;

  const filters = dialog.searchFilters;
  if (filters) {
    if (filters.category) return `category:${filters.category}`;
    if (filters.specialty) return `specialty:${filters.specialty}`;
    if (filters.genre) return `genre:${filters.genre}`;
    if (filters.taxonomy) return `tag:${filters.taxonomy}`;
    if (filters.studio) return `studio:${filters.studio}`;
    if (filters.person) return `person:${filters.person}`;
    if (filters.contentType) return `contentType:${filters.contentType}`;
    if (filters.q?.trim()) return `q:${encodeURIComponent(filters.q.trim())}`;
  }

  if (dialog.isPaginationEnabled && dialog.discoverType) {
    const content = dialog.discoverContent ?? "all";
    return `discover:${dialog.discoverType}:${content}`;
  }

  if (dialog.title?.trim()) {
    return `list:${encodeURIComponent(dialog.title.trim())}`;
  }

  return null;
}

export interface ParsedExploreDeepLink {
  title: string;
  searchFilters?: GlobalSearchFilterParams;
  discoverType?: string;
  discoverContent?: string;
  isPaginationEnabled?: boolean;
}

export function parseExploreDialogQuery(
  value: string | null | undefined,
): ParsedExploreDeepLink | null {
  if (!value?.trim()) return null;

  const trimmed = value.trim();
  const colon = trimmed.indexOf(":");
  if (colon <= 0) return null;

  const kind = trimmed.slice(0, colon);
  const payload = trimmed.slice(colon + 1);
  if (!payload) return null;

  switch (kind) {
    case "category":
      return {
        title: humanizeSlug(payload),
        searchFilters: { category: decodeExploreToken(payload) },
      };
    case "specialty":
      return {
        title: humanizeSlug(payload),
        searchFilters: { specialty: decodeExploreToken(payload) },
      };
    case "genre":
      return {
        title: humanizeSlug(payload),
        searchFilters: { genre: decodeExploreToken(payload) },
      };
    case "tag":
      return {
        title: humanizeSlug(payload),
        searchFilters: { taxonomy: decodeExploreToken(payload) },
      };
    case "studio":
      return {
        title: humanizeSlug(payload),
        searchFilters: { studio: decodeExploreToken(payload) },
      };
    case "person":
      return {
        title: humanizeSlug(payload),
        searchFilters: { person: decodeExploreToken(payload) },
      };
    case "contentType":
      return {
        title: humanizeSlug(payload),
        searchFilters: { contentType: decodeExploreToken(payload) },
      };
    case "q": {
      const q = decodeExploreToken(payload);
      return { title: q, searchFilters: { q } };
    }
    case "discover": {
      const secondColon = payload.indexOf(":");
      const discoverType =
        secondColon === -1 ? payload : payload.slice(0, secondColon);
      const discoverContent =
        secondColon === -1 ? "all" : payload.slice(secondColon + 1) || "all";
      return {
        title: humanizeSlug(discoverType),
        discoverType,
        discoverContent,
        isPaginationEnabled: true,
      };
    }
    case "list": {
      const title = decodeExploreToken(payload);
      return { title };
    }
    default:
      return null;
  }
}

export function exploreDeepLinkMatchesStack(
  param: string,
  top: DialogState | undefined,
): boolean {
  if (!top || top.type !== "explore" || !top.isOpen) return false;
  return serializeExploreDialogToQuery(top) === param;
}