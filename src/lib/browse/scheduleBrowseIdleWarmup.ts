import { warmPreviewHlsModule } from "@/lib/video/warmPreviewHls";

type BrowseWarmupRequest = {
  hls?: boolean;
  titleDialog?: boolean;
  castDialog?: boolean;
};

let idleScheduled = false;
let hlsWarmed = false;
let titleDialogWarmed = false;
let castDialogWarmed = false;

let pending: BrowseWarmupRequest = {};

function flushWarmup(request: BrowseWarmupRequest): void {
  if (request.hls && !hlsWarmed) {
    hlsWarmed = true;
    warmPreviewHlsModule();
  }
  if (request.titleDialog && !titleDialogWarmed) {
    titleDialogWarmed = true;
    void import("@/components/TitlePage/TitleDialog");
  }
  if (request.castDialog && !castDialogWarmed) {
    castDialogWarmed = true;
    void import("@/components/Dialogs/CastDialog");
  }
}

function isWarmupSatisfied(request: BrowseWarmupRequest): boolean {
  return (
    (!request.hls || hlsWarmed) &&
    (!request.titleDialog || titleDialogWarmed) &&
    (!request.castDialog || castDialogWarmed)
  );
}

/** One idle callback for browse-only warmup (hls + optional dialog chunks). */
export function scheduleBrowseIdleWarmup(
  request: BrowseWarmupRequest = { hls: true },
): void {
  pending = {
    hls: Boolean(pending.hls || request.hls),
    titleDialog: Boolean(pending.titleDialog || request.titleDialog),
    castDialog: Boolean(pending.castDialog || request.castDialog),
  };

  if (isWarmupSatisfied(pending)) {
    pending = {};
    return;
  }

  if (idleScheduled) return;
  idleScheduled = true;

  const run = () => {
    idleScheduled = false;
    const snapshot = { ...pending };
    pending = {};
    flushWarmup(snapshot);
  };

  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(run, { timeout: 4000 });
    return;
  }

  run();
}