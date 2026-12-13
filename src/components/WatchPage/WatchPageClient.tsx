"use client";

import dynamic from "next/dynamic";
import WatchPageLoader from "@/components/WatchPage/WatchPageLoader";

const WatchPageContent = dynamic(
  () => import("@/components/WatchPage/WatchPageContent"),
  { ssr: false, loading: () => <WatchPageLoader /> },
);

interface WatchPageClientProps {
  contentId: string;
  contentType: "movie" | "tv" | "scene";
  seasonId?: string | null;
  episodeId?: string | null;
}

export default function WatchPageClient(props: WatchPageClientProps) {
  return <WatchPageContent {...props} />;
}