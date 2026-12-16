import {
  parseHlsMasterPlaylist,
  resolvePlaylistUri,
  buildFilteredHlsMaster,
} from "./hlsMasterPlaylist";

/** Rewrites variant lines to absolute CDN URLs (required when master is served from same-origin API). */
export function absolutizeHlsMasterPlaylist(
  masterText: string,
  masterAbsoluteUrl: string,
): string {
  const parsed = parseHlsMasterPlaylist(masterText);
  if (parsed.variants.length === 0) {
    return masterText;
  }
  return buildFilteredHlsMaster(parsed, parsed.variants, (uri) =>
    resolvePlaylistUri(masterAbsoluteUrl, uri),
  );
}