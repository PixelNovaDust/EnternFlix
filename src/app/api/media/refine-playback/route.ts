import { NextResponse } from "next/server";
import type { PlaybackData } from "@/types/playback";
import { config } from "@/lib/env/env";
import {
  isAllowedMasterPlaylistPath,
  refinePlaybackLadder,
  shouldSkipClientLadderRefine,
} from "@/lib/video/ladderRefineService";
import { withImmediateHlsSource } from "@/lib/video/playbackSource";
import { resolveMediaUrl } from "@/utils/videoHelpers";
import { absolutizeMediaReference } from "@/utils/mediaPath";

export const runtime = "nodejs";

function isPlaybackRefineRequest(body: unknown): body is Pick<
  PlaybackData,
  "streaming" | "video" | "durationSec"
> & {
  streaming: { type: string; masterPlaylist: string };
  video: { defaultQuality: string; qualities: PlaybackData["video"]["qualities"] };
} {
  if (!body || typeof body !== "object") return false;
  const record = body as Record<string, unknown>;
  const streaming = record.streaming;
  if (!streaming || typeof streaming !== "object") return false;
  const master = (streaming as { masterPlaylist?: string }).masterPlaylist;
  return typeof master === "string" && master.length > 0;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!isPlaybackRefineRequest(body)) {
    return NextResponse.json({ error: "Invalid playback payload" }, { status: 400 });
  }

  if (body.streaming.type !== "HLS") {
    return NextResponse.json({
      playback: body,
      playbackSourceUrl: null,
    });
  }

  if (!isAllowedMasterPlaylistPath(body.streaming.masterPlaylist)) {
    return NextResponse.json({ error: "Invalid master playlist path" }, { status: 400 });
  }

  const mediaBase = config.customApi.imageBaseUrl;
  const normalize = (path: string) =>
    absolutizeMediaReference(path, undefined, mediaBase);

  const playback: PlaybackData = withImmediateHlsSource({
    ...(body as PlaybackData),
    streaming: {
      ...(body as PlaybackData).streaming,
      masterPlaylist: normalize(body.streaming.masterPlaylist),
    },
    video: {
      ...(body as PlaybackData).video,
      qualities: body.video.qualities.map((q) => ({
        ...q,
        playlist: normalize(q.playlist),
      })),
    },
    audio: {
      ...(body as PlaybackData).audio,
      tracks: (body as PlaybackData).audio.tracks.map((t) => ({
        ...t,
        playlist: t.playlist ? normalize(t.playlist) : "",
      })),
    },
  });

  if (shouldSkipClientLadderRefine(playback)) {
    const source = resolveMediaUrl(playback.streaming.masterPlaylist);
    return NextResponse.json({
      playback: {
        ...playback,
        streaming: { ...playback.streaming, playbackSourceUrl: source },
      },
      playbackSourceUrl: source,
    });
  }

  try {
    const refined = await refinePlaybackLadder(playback, fetch);
    return NextResponse.json({
      playback: {
        ...refined.playback,
        streaming: {
          ...refined.playback.streaming,
          playbackSourceUrl: refined.playbackSourceUrl,
        },
      },
      playbackSourceUrl: refined.playbackSourceUrl,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to refine playback ladder";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}