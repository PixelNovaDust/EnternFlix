/** Routes that prefetch heavy RSC/data and compete with the current page. */
const NO_PREFETCH_PATHS = new Set([
  "/browse",
  "/browse/pornstars",
  "/browse/movies",
  "/browse/tv-shows",
  "/browse/scenes",
]);

function normalizePath(href: string): string {
  const raw = href.trim();
  if (!raw) return "/";
  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    try {
      return new URL(raw).pathname;
    } catch {
      return raw.split("?")[0] ?? raw;
    }
  }
  return raw.split("?")[0] ?? raw;
}

export function shouldPrefetchHref(href: string): boolean {
  const path = normalizePath(href);
  if (NO_PREFETCH_PATHS.has(path)) return false;
  if (path.startsWith("/watch")) return false;
  if (
    path.startsWith("/movies/") ||
    path.startsWith("/tv/") ||
    path.startsWith("/scenes/")
  ) {
    return false;
  }
  return true;
}