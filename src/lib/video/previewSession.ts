export type PreviewSessionOwner = "banner" | "card" | "title-dialog";

type Listener = () => void;

const OWNER_PRIORITY: Record<PreviewSessionOwner, number> = {
  banner: 0,
  card: 1,
  "title-dialog": 2,
};

let activeOwner: PreviewSessionOwner | null = null;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function getPreviewSessionOwner(): PreviewSessionOwner | null {
  return activeOwner;
}

export function claimPreviewSession(
  owner: PreviewSessionOwner,
  options?: { preempt?: boolean },
): boolean {
  if (activeOwner === owner) return true;
  if (activeOwner !== null) {
    if (!options?.preempt) return false;
    if (OWNER_PRIORITY[owner] <= OWNER_PRIORITY[activeOwner]) {
      return false;
    }
    activeOwner = owner;
    notify();
    return true;
  }
  activeOwner = owner;
  notify();
  return true;
}

export function releasePreviewSession(owner: PreviewSessionOwner): void {
  if (activeOwner !== owner) return;
  activeOwner = null;
  notify();
}

export function subscribePreviewSession(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isPreviewSuppressedForBanner(): boolean {
  return activeOwner === "card" || activeOwner === "title-dialog";
}