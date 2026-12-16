/** String literals matching hls.js `ErrorTypes` / `ErrorDetails` / `Events` (no runtime import). */

export const HLS_ERROR_TYPES = {
  NETWORK_ERROR: "networkError",
  MEDIA_ERROR: "mediaError",
} as const;

export const HLS_ERROR_DETAILS = {
  LEVEL_LOAD_ERROR: "levelLoadError",
  MANIFEST_LOAD_ERROR: "manifestLoadError",
  FRAG_LOAD_ERROR: "fragLoadError",
} as const;

export const HLS_EVENTS = {
  MANIFEST_PARSED: "hlsManifestParsed",
  LEVEL_SWITCHED: "hlsLevelSwitched",
  FRAG_LOADED: "hlsFragLoaded",
  ERROR: "hlsError",
} as const;