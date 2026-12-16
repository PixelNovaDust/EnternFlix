import { getImageUrl } from "@/utils/movieHelpers";

const MAX_CONCURRENT_WARMS = 2;
const MAX_LIST_DIALOG_BACKDROP_WARMS = 8;

let activeWarms = 0;
const warmQueue: string[] = [];
const warmedKeys = new Set<string>();
let listBackdropWarmCount = 0;

function pumpWarmQueue(): void {
  while (activeWarms < MAX_CONCURRENT_WARMS && warmQueue.length > 0) {
    const src = warmQueue.shift();
    if (!src) return;

    activeWarms++;
    const img = new Image();
    img.decoding = "async";
    const finish = () => {
      activeWarms--;
      pumpWarmQueue();
    };
    img.onload = finish;
    img.onerror = finish;
    img.src = src;
  }
}

function enqueueWarmSrc(
  src: string,
  options?: { kind?: "list-backdrop" },
): void {
  if (typeof window === "undefined" || !src) return;
  if (warmedKeys.has(src)) return;

  if (options?.kind === "list-backdrop") {
    if (listBackdropWarmCount >= MAX_LIST_DIALOG_BACKDROP_WARMS) return;
    listBackdropWarmCount++;
  }

  warmedKeys.add(src);
  warmQueue.push(src);
  pumpWarmQueue();
}

/** Preload the CDN/original URL (same bytes as `originalQuality` on `RemoteImage`). */
export function warmRemoteImage(
  pathOrUrl: string | null | undefined,
  queueOptions?: { kind?: "list-backdrop" },
): void {
  if (typeof window === "undefined") return;
  const raw = pathOrUrl?.trim();
  if (!raw) return;
  const resolved = getImageUrl(raw) || raw;
  enqueueWarmSrc(resolved, queueOptions);
}

export function warmCastDialogBackdrop(
  backdrop: string | null | undefined,
  profileFallback?: string | null,
  options?: { fromListBatch?: boolean },
): void {
  const path = backdrop ?? profileFallback;
  if (!path) return;
  warmRemoteImage(
    path,
    options?.fromListBatch ? { kind: "list-backdrop" } : undefined,
  );
}

export function warmTitleDialogBackdrop(
  backdropPath: string | null | undefined,
): void {
  warmRemoteImage(backdropPath);
}

export function warmPersonProfileCard(profile: string | null | undefined): void {
  warmRemoteImage(profile);
}

/** Test-only reset */
export function resetImageWarmQueueForTests(): void {
  activeWarms = 0;
  warmQueue.length = 0;
  warmedKeys.clear();
  listBackdropWarmCount = 0;
}