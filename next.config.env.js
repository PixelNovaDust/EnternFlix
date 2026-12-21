/**
 * Shared env parsing for next.config.js (kept in plain Node so config stays DRY).
 * Values come from .env / .env.local via `loadEnvConfig` in next.config.js.
 */

function parseCsv(value) {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Keep in sync with `IMAGE_QUALITY` in `src/constants/images.ts`. */
const REQUIRED_IMAGE_QUALITIES = [70, 75, 82, 85, 90, 95];

function parseImageQualities(value, fallback = REQUIRED_IMAGE_QUALITIES) {
  const parsed = parseCsv(value)
    .map((part) => Number.parseInt(part, 10))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 100);
  const merged = new Set([...REQUIRED_IMAGE_QUALITIES, ...parsed]);
  if (merged.size === REQUIRED_IMAGE_QUALITIES.length && parsed.length === 0) {
    return [...fallback];
  }
  return [...merged].sort((a, b) => a - b);
}

/** Snapshot of NEXT_PUBLIC_* vars used by next.config.js after loadEnvConfig. */
function readNextConfigEnv() {
  return {
    apiUrl: process.env.NEXT_PUBLIC_CUSTOM_API_URL,
    imageBaseUrl: process.env.NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    imageHosts: parseCsv(process.env.NEXT_PUBLIC_IMAGE_HOSTS),
    /** e.g. `**.emm4bi8s.dev` → next/image remotePatterns */
    imageRemoteHostWildcard:
      process.env.NEXT_PUBLIC_IMAGE_REMOTE_HOST_WILDCARD?.trim() || "",
    /** Extra CSP img/media/connect sources, e.g. `https://*.emm4bi8s.dev` */
    cspExtraOrigins: parseCsv(process.env.NEXT_PUBLIC_CSP_EXTRA_ORIGINS),
    imageQualities: parseImageQualities(undefined),
  };
}

module.exports = {
  parseCsv,
  parseImageQualities,
  readNextConfigEnv,
  REQUIRED_IMAGE_QUALITIES,
};