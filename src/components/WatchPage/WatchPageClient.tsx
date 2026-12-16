"use client";

import dynamic from "next/dynamic";
import type { PlaybackInfo } from "@/types/playback";

/** Code-split only; route `loading.tsx` already shows the watch spinner. */
const WatchPageContent = dynamic(
  () => import("@/components/WatchPage/WatchPageContent"),
  { ssr: false },
);

interface WatchPageClientProps {
  contentId: string;
  contentType: "movie" | "tv" | "scene";
  seasonId?: string | null;
  episodeId?: string | null;
  initialPlaybackInfo?: PlaybackInfo;
}

export default function WatchPageClient(props: WatchPageClientProps) {
  return <WatchPageContent {...props} />;
}