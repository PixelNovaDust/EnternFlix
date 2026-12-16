import { cache } from "react";
import { notFound } from "next/navigation";
import WatchPageClient from "@/components/WatchPage/WatchPageClient";
import { createPageMetadata } from "@/lib/seo/metadata";
import { JsonLd, buildTitleJsonLd } from "@/lib/seo/jsonLd";
import { parseWatchQueryType } from "@/constants/contentTypes";
import { fetchTitleData } from "@/services/content/titleContent";
import { playbackInfoFromContent } from "@/lib/watch/playbackInfo";
import type { PlaybackInfo } from "@/types/playback";

const getTitle = cache(fetchTitleData);

interface WatchPageProps {
  searchParams: Promise<{
    id?: string;
    type?: string;
    season?: string;
    episode?: string;
  }>;
}

const BASE_KEYWORDS = ["watch", "stream", "movie", "tv show"];

export async function generateMetadata({ searchParams }: WatchPageProps) {
  const { id, type } = await searchParams;
  const path =
    id && type ? `/watch?id=${encodeURIComponent(id)}&type=${type}` : "/watch";

  let title = "Watch";
  let description = "Watch selected movie or TV content on EnternFlix.";

  if (id) {
    try {
      const { content } = await getTitle(id);
      if (content.title) {
        title = `Watch ${content.title}`;
        description =
          content.overview?.trim() || `Stream ${content.title} on EnternFlix.`;
      }
    } catch {
      // keep defaults
    }
  }

  return createPageMetadata({
    title,
    description,
    path,
    keywords: BASE_KEYWORDS,
    noIndex: true,
  });
}

export default async function WatchPage({ searchParams }: WatchPageProps) {
  const params = await searchParams;
  const id = params.id ?? null;
  const type = parseWatchQueryType(params.type);
  const seasonId = params.season ?? null;
  const episodeId = params.episode ?? null;

  if (!id || !type) {
    notFound();
  }

  let titleJsonLd: ReturnType<typeof buildTitleJsonLd> | null = null;
  let initialPlaybackInfo: PlaybackInfo | undefined;

  try {
    const { content, mediaType } = await getTitle(id);
    titleJsonLd = buildTitleJsonLd(content, mediaType);
    initialPlaybackInfo = playbackInfoFromContent(content);
  } catch {
    // overlay falls back to client title fetch if needed
  }

  return (
    <>
      {titleJsonLd ? <JsonLd data={titleJsonLd} id="title-jsonld" /> : null}
      <WatchPageClient
        contentId={id}
        contentType={type}
        seasonId={seasonId}
        episodeId={episodeId}
        initialPlaybackInfo={initialPlaybackInfo}
      />
    </>
  );
}