import { config } from "@/lib/env/env";

function hostnameFromUrl(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function hostnameFromImageBase(): string | null {
  const base = config.customApi.imageBaseUrl?.trim();
  if (!base) return null;
  return hostnameFromUrl(base.startsWith("http") ? base : `https://${base}`);
}

/** Matches `**.example.com` style wildcards from `NEXT_PUBLIC_IMAGE_REMOTE_HOST_WILDCARD`. */
function matchesRemoteHostWildcard(hostname: string, pattern: string): boolean {
  const trimmed = pattern.trim();
  if (!trimmed) return false;
  const suffix = trimmed.startsWith("**.")
    ? trimmed.slice(2)
    : trimmed.startsWith("*.")
      ? trimmed.slice(1)
      : trimmed;
  const normalized = suffix.startsWith(".") ? suffix : `.${suffix}`;
  return hostname === suffix.replace(/^\./, "") || hostname.endsWith(normalized);
}

function isAllowedImageHostname(hostname: string): boolean {
  const baseHost = hostnameFromImageBase();
  if (baseHost && hostname === baseHost) return true;

  for (const host of config.images.extraHosts) {
    const normalized = host.toLowerCase();
    if (hostname === normalized || hostname.endsWith(`.${normalized}`)) {
      return true;
    }
  }

  if (
    config.images.remoteHostWildcard &&
    matchesRemoteHostWildcard(hostname, config.images.remoteHostWildcard)
  ) {
    return true;
  }

  return false;
}

/** True when `next/image` can fetch and resize (must match `images.remotePatterns` in next.config). */
export function isNextImageOptimizable(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("//")) return false;
  if (trimmed.startsWith("/")) return true;
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) return false;
  if (!/^https?:\/\//.test(trimmed)) return false;

  const hostname = hostnameFromUrl(trimmed);
  if (!hostname) return false;
  return isAllowedImageHostname(hostname);
}