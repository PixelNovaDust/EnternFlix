import { LADDER_REFINE_TIMEOUTS } from "./ladderRefineConstants";

const DEFAULT_TIMEOUT_MS = LADDER_REFINE_TIMEOUTS.PROBE_MS;
const PROBE_CACHE_TTL_MS = 60_000;

export type MediaProbeFetch = (
  input: string,
  init?: RequestInit,
) => Promise<Response>;

const probeCache = new Map<string, { ok: boolean; expiresAt: number }>();

function readProbeCache(url: string): boolean | undefined {
  const hit = probeCache.get(url);
  if (!hit) return undefined;
  if (hit.expiresAt <= Date.now()) {
    probeCache.delete(url);
    return undefined;
  }
  return hit.ok;
}

function writeProbeCache(url: string, ok: boolean): void {
  probeCache.set(url, { ok, expiresAt: Date.now() + PROBE_CACHE_TTL_MS });
}

/** True when the URL returns a success response suitable for HLS playlists (or segments). */
export async function isMediaUrlReachable(
  url: string,
  fetchImpl: MediaProbeFetch = fetch,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<boolean> {
  if (!url?.trim()) return false;

  const cached = readProbeCache(url);
  if (cached !== undefined) return cached;

  const signal = AbortSignal.timeout(timeoutMs);

  try {
    const head = await fetchImpl(url, { method: "HEAD", signal });
    if (head.ok) {
      writeProbeCache(url, true);
      return true;
    }
    if (head.status === 404 || head.status === 403 || head.status === 410) {
      writeProbeCache(url, false);
      return false;
    }
  } catch {
    // fall through to GET probe
  }

  try {
    const get = await fetchImpl(url, {
      method: "GET",
      headers: { Range: "bytes=0-0" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const ok = get.ok || get.status === 206;
    writeProbeCache(url, ok);
    return ok;
  } catch {
    writeProbeCache(url, false);
    return false;
  }
}