const STORAGE_KEY = "enternflix.watch.abr.bps";

export function readStoredBandwidthEstimate(): number | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : undefined;
  } catch {
    return undefined;
  }
}

export function storeBandwidthEstimate(bps: number): void {
  if (typeof window === "undefined" || !Number.isFinite(bps) || bps <= 0) {
    return;
  }
  try {
    sessionStorage.setItem(STORAGE_KEY, String(Math.round(bps)));
  } catch {
    // ignore quota / privacy mode
  }
}