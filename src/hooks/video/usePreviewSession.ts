"use client";

import { useEffect, useState } from "react";
import {
  claimPreviewSession,
  getPreviewSessionOwner,
  isPreviewSuppressedForBanner,
  releasePreviewSession,
  subscribePreviewSession,
  type PreviewSessionOwner,
} from "@/lib/video/previewSession";

export function usePreviewSessionOwner(): PreviewSessionOwner | null {
  const [owner, setOwner] = useState<PreviewSessionOwner | null>(() =>
    getPreviewSessionOwner(),
  );

  useEffect(() => subscribePreviewSession(() => setOwner(getPreviewSessionOwner())), []);

  return owner;
}

/** Claims a single active card/banner/title HLS preview slot (watch player excluded). */
export function useClaimPreviewSession(
  owner: PreviewSessionOwner,
  active: boolean,
): boolean {
  const [claimed, setClaimed] = useState(false);
  const preempt = owner === "card" || owner === "title-dialog";

  useEffect(() => {
    if (!active) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear slot claim state when preview deactivates
      setClaimed(false);
      return;
    }

    // Claim once on activation; subscribers only observe ownership changes
    // to prevent mutually-recursive preemption loops.
    const ok = claimPreviewSession(owner, { preempt });
    setClaimed(ok);

    const unsubscribe = subscribePreviewSession(() => {
      setClaimed(getPreviewSessionOwner() === owner);
    });
    return () => {
      unsubscribe();
      releasePreviewSession(owner);
      setClaimed(false);
    };
  }, [active, owner, preempt]);

  return claimed;
}

/** True while a card or title-dialog preview owns the shared slot (banner should pause). */
export function usePreviewSuppressedForBanner(): boolean {
  const [suppressed, setSuppressed] = useState(() =>
    isPreviewSuppressedForBanner(),
  );

  useEffect(
    () =>
      subscribePreviewSession(() =>
        setSuppressed(isPreviewSuppressedForBanner()),
      ),
    [],
  );

  return suppressed;
}