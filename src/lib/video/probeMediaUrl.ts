import { LADDER_REFINE_TIMEOUTS } from "./ladderRefineConstants";

const DEFAULT_TIMEOUT_MS = LADDER_REFINE_TIMEOUTS.PROBE_MS;
const PROBE_CACHE_OK_TTL_MS = 60_000;
const PROBE_CACHE_NEGATIVE_TTL_MS = 15_000;
const PROBE_CACHE_MAX_ENTRIES = 500;

export type MediaProbeFetch = (
  input: string,
  init?: RequestInit,
) => Promise<Response>;

const probeCache = new Map<string, { ok: boolean; expiresAt: number }>();

function combineSignals(
  timeoutMs: number,
  callerSignal?: AbortSignal,
): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  if (!callerSignal) return timeoutSignal;
  return AbortSignal.any([callerSignal, timeoutSignal]);
}

function readProbeCache(url: string): boolean | undefined {
  const hit = probeCache.get(url);
  if (!hit) return undefined;
  if (hit.expiresAt <= Date.now()) {
    probeCache.delete(url);
    return undefined;
  }
  // Refresh insertion order for simple LRU eviction.
  probeCache.delete(url);
  probeCache.set(url, hit);
  return hit.ok;
}

function writeProbeCache(url: string, ok: boolean): void {
  const ttl = ok ? PROBE_CACHE_OK_TTL_MS : PROBE_CACHE_NEGATIVE_TTL_MS;
  if (probeCache.has(url)) {
    probeCache.delete(url);
  } else if (probeCache.size >= PROBE_CACHE_MAX_ENTRIES) {
    const oldestKey = probeCache.keys().next().value;
    if (oldestKey !== undefined) {
      probeCache.delete(oldestKey);
    }
  }
  probeCache.set(url, { ok, expiresAt: Date.now() + ttl });
}

export function clearProbeCache(): void {
  probeCache.clear();
}

export function getProbeCacheSize(): number {
  return probeCache.size;
}

/** True when the URL returns a success response suitable for HLS playlists (or segments). */
export async function isMediaUrlReachable(
  url: string,
  fetchImpl: MediaProbeFetch = fetch,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  callerSignal?: AbortSignal,
): Promise<boolean> {
  if (!url?.trim() || callerSignal?.aborted) return false;

  const cached = readProbeCache(url);
  if (cached !== undefined) return cached;

  try {
    const head = await fetchImpl(url, {
      method: "HEAD",
      redirect: "manual",
      signal: combineSignals(timeoutMs, callerSignal),
    });
    void head.body?.cancel();
    if (head.ok) {
      writeProbeCache(url, true);
      return true;
    }
    if (head.status === 404 || head.status === 403 || head.status === 410) {
      writeProbeCache(url, false);
      return false;
    }
  } catch {
    if (callerSignal?.aborted) return false;
    // fall through to GET probe
  }

  try {
    const get = await fetchImpl(url, {
      method: "GET",
      headers: { Range: "bytes=0-0" },
      redirect: "manual",
      signal: combineSignals(timeoutMs, callerSignal),
    });
    void get.body?.cancel();
    const ok = get.ok || get.status === 206;
    if (ok) {
      writeProbeCache(url, true);
      return true;
    }
    // Only cache deterministic client-missing statuses; never poison transient 5xx/timeouts.
    if (get.status === 404 || get.status === 403 || get.status === 410) {
      writeProbeCache(url, false);
    }
    return false;
  } catch {
    return false;
  }
}