/** Shared timeouts for CDN ladder probes (fail fast, fallback to API master). */
export const LADDER_REFINE_TIMEOUTS = {
  CLIENT_REFINE_MS: 8_000,
  MASTER_FETCH_MS: 6_000,
  HLS_MASTER_ROUTE_MS: 8_000,
  PROBE_MS: 4_000,
} as const;

/** Same-origin filtered master playlist cache (probe results cached separately). */
export const HLS_MASTER_HTTP_CACHE_SEC = 120;