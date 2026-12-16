"use client";

import { useEffect } from "react";
import { scheduleBrowseIdleWarmup } from "@/lib/browse/scheduleBrowseIdleWarmup";

/** Idle-warm hls.js for banner/card previews — browse layout only (not /watch). */
export default function BrowsePreviewWarmup() {
  useEffect(() => {
    scheduleBrowseIdleWarmup({ hls: true });
  }, []);

  return null;
}