const STORAGE_KEY = "enternflix.watch.abr.bps";
const ESTIMATE_TTL_MS = 30 * 60 * 1000;
const WRITE_THROTTLE_MS = 5_000;

let lastWriteAt = 0;

export function readStoredBandwidthEstimate(): number | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed === "number") {
      return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
    }
    if (
      parsed &&
      typeof parsed === "object" &&
      "bps" in parsed &&
      "at" in parsed
    ) {
      const { bps, at } = parsed as { bps: unknown; at: unknown };
      if (
        typeof bps === "number" &&
        Number.isFinite(bps) &&
        bps > 0 &&
        typeof at === "number" &&
        Date.now() - at <= ESTIMATE_TTL_MS
      ) {
        return bps;
      }
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function storeBandwidthEstimate(bps: number): void {
  if (typeof window === "undefined" || !Number.isFinite(bps) || bps <= 0) {
    return;
  }
  const now = Date.now();
  if (now - lastWriteAt < WRITE_THROTTLE_MS) return;
  lastWriteAt = now;
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ bps: Math.round(bps), at: now }),
    );
  } catch {
    // ignore quota / privacy mode
  }
}