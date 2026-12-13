export const SBP_CONTENT_TYPES = [
  "MOVIE",
  "EPISODE",
  "SCENE",
  "TRAILER",
  "CLIP",
  "BTS",
] as const;

export type SbpContentType = (typeof SBP_CONTENT_TYPES)[number];

export function normalizeSbpContentType(
  value?: string | null,
): SbpContentType | undefined {
  if (!value?.trim()) return undefined;
  const upper = value.trim().toUpperCase();
  return SBP_CONTENT_TYPES.includes(upper as SbpContentType)
    ? (upper as SbpContentType)
    : undefined;
}

export type ContentBrowseScope =
  | "all"
  | "movie"
  | "tv"
  | "scene"
  | "trailer"
  | "clip"
  | "bts";

export const BROWSE_SCOPE_TO_BANNER: Record<
  Exclude<ContentBrowseScope, "all">,
  SbpContentType
> = {
  movie: "MOVIE",
  tv: "EPISODE",
  scene: "SCENE",
  trailer: "TRAILER",
  clip: "CLIP",
  bts: "BTS",
};

export type BrowseSlug = "movie" | "tv" | "scene";

export function sbpTypeToBrowseSlug(type?: SbpContentType): BrowseSlug {
  if (type === "MOVIE") return "movie";
  if (type === "EPISODE") return "tv";
  if (type === "SCENE") return "scene";
  if (type === "TRAILER" || type === "CLIP" || type === "BTS") {
    return "scene";
  }
  return "movie";
}

export function isEpisodeLike(type?: SbpContentType): boolean {
  return type === "EPISODE";
}

export type WatchRouteScope = "movie" | "tv" | "scene";

export function parseWatchQueryType(
  value?: string | null,
): WatchRouteScope | null {
  if (!value?.trim()) return null;
  const upper = value.trim().toUpperCase();
  if (upper === "MOVIE" || value === "movie") return "movie";
  if (upper === "EPISODE" || value === "tv") return "tv";
  if (upper === "SCENE" || value === "scene") return "scene";
  return null;
}

/** CDN / storage path folder (`movies` | `tv` | `scenes`). */
export type MediaPathFolder = "movies" | "tv" | "scenes";

export function sbpTypeToMediaPathFolder(
  type?: SbpContentType | string | null,
): MediaPathFolder {
  const normalized = normalizeSbpContentType(
    typeof type === "string" ? type : type ?? undefined,
  );
  if (normalized === "EPISODE") return "tv";
  if (normalized === "SCENE") return "scenes";
  return "movies";
}

/** @deprecated Use {@link sbpTypeToMediaPathFolder}. */
export function contentTypeToPreviewFolder(
  type?: SbpContentType | string | null,
): MediaPathFolder {
  return sbpTypeToMediaPathFolder(type);
}

export function playbackScopeToMediaPathFolder(
  scope: WatchRouteScope,
): MediaPathFolder {
  if (scope === "movie") return "movies";
  if (scope === "scene") return "scenes";
  return "tv";
}

export function sbpTypeToPlaybackScope(
  type?: SbpContentType | string | null,
): WatchRouteScope {
  const normalized = normalizeSbpContentType(
    typeof type === "string" ? type : type ?? undefined,
  );
  if (normalized === "EPISODE") return "tv";
  if (normalized === "SCENE") return "scene";
  return "movie";
}

export function normalizePlaybackScope(
  value?: string | null,
): WatchRouteScope | null {
  const fromWatch = parseWatchQueryType(value);
  if (fromWatch) return fromWatch;
  const normalized = normalizeSbpContentType(value ?? undefined);
  if (normalized === "MOVIE" || normalized === "EPISODE" || normalized === "SCENE") {
    return sbpTypeToPlaybackScope(normalized);
  }
  return null;
}

/** Ensures asset paths use the canonical folder prefix for the content scope. */
export function rewriteMediaPathToScope(
  path: string,
  scope: WatchRouteScope,
): string {
  const trimmed = path.trim().replace(/^\//, "");
  if (!trimmed) return trimmed;
  const targetFolder = playbackScopeToMediaPathFolder(scope);
  return trimmed.replace(
    /^(movie|movies|tv|scene|scenes)\//i,
    `${targetFolder}/`,
  );
}

/** `type` query value for `/watch` (API content type enum). */
export function sbpTypeToWatchQueryValue(type?: SbpContentType): string {
  if (type === "EPISODE") return "EPISODE";
  if (type === "SCENE") return "SCENE";
  return "MOVIE";
}
