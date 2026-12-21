import { NextResponse } from "next/server";
import type { PlaybackData } from "@/types/playback";
import { config } from "@/lib/env/env";
import {
  getAllowedMediaOrigins,
  isAllowedMasterPlaylistPath,
  refinePlaybackLadder,
  shouldSkipClientLadderRefine,
} from "@/lib/video/ladderRefineService";
import { withImmediateHlsSource } from "@/lib/video/playbackSource";
import { resolveMediaUrl } from "@/utils/videoHelpers";
import {
  absolutizeMediaReference,
  isAllowedMediaUrl,
} from "@/utils/mediaPath";

export const runtime = "nodejs";

const MAX_QUALITIES = 32;
const MAX_AUDIO_TRACKS = 64;

function isPlaybackRefineRequest(body: unknown): body is Pick<
  PlaybackData,
  "streaming" | "video" | "durationSec"
> & {
  streaming: { type: string; masterPlaylist: string };
  video: {
    defaultQuality?: string;
    qualities: PlaybackData["video"]["qualities"];
  };
  audio?: { tracks: PlaybackData["audio"]["tracks"] };
} {
  if (!body || typeof body !== "object") return false;
  const record = body as Record<string, unknown>;
  const streaming = record.streaming;
  if (!streaming || typeof streaming !== "object") return false;
  const streamRec = streaming as Record<string, unknown>;
  if (typeof streamRec.type !== "string" || !streamRec.type.trim()) return false;
  if (
    typeof streamRec.masterPlaylist !== "string" ||
    !streamRec.masterPlaylist.trim()
  ) {
    return false;
  }

  const video = record.video;
  if (!video || typeof video !== "object") return false;
  const videoRec = video as Record<string, unknown>;
  if (
    !Array.isArray(videoRec.qualities) ||
    videoRec.qualities.length > MAX_QUALITIES
  ) {
    return false;
  }
  for (const item of videoRec.qualities) {
    if (!item || typeof item !== "object") return false;
    if (typeof (item as Record<string, unknown>).playlist !== "string") {
      return false;
    }
  }

  if (record.audio !== undefined) {
    if (!record.audio || typeof record.audio !== "object") return false;
    const audioRec = record.audio as Record<string, unknown>;
    if (audioRec.tracks !== undefined) {
      if (
        !Array.isArray(audioRec.tracks) ||
        audioRec.tracks.length > MAX_AUDIO_TRACKS
      ) {
        return false;
      }
      for (const track of audioRec.tracks) {
        if (!track || typeof track !== "object") return false;
        const playlist = (track as Record<string, unknown>).playlist;
        if (playlist !== undefined && typeof playlist !== "string") {
          return false;
        }
      }
    }
  }

  return true;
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

  const allowedOrigins = getAllowedMediaOrigins();
  const mediaBase = config.customApi.imageBaseUrl;
  const normalize = (path: string) =>
    absolutizeMediaReference(path, undefined, mediaBase);

  const normalizedMaster = normalize(body.streaming.masterPlaylist);
  if (!isAllowedMediaUrl(normalizedMaster, allowedOrigins)) {
    return NextResponse.json({ error: "Invalid master playlist origin" }, { status: 400 });
  }

  const normalizedQualities = [];
  for (const q of body.video.qualities) {
    const normalizedPlaylist = normalize(q.playlist);
    if (!isAllowedMediaUrl(normalizedPlaylist, allowedOrigins)) {
      return NextResponse.json({ error: "Invalid quality playlist URL" }, { status: 400 });
    }
    normalizedQualities.push({ ...q, playlist: normalizedPlaylist });
  }

  const rawTracks = body.audio?.tracks ?? [];
  const normalizedTracks = [];
  for (const t of rawTracks) {
    if (t.playlist?.trim()) {
      const normalizedPlaylist = normalize(t.playlist);
      if (!isAllowedMediaUrl(normalizedPlaylist, allowedOrigins)) {
        return NextResponse.json({ error: "Invalid audio playlist URL" }, { status: 400 });
      }
      normalizedTracks.push({ ...t, playlist: normalizedPlaylist });
    } else {
      normalizedTracks.push({ ...t, playlist: "" });
    }
  }

  const playback: PlaybackData = withImmediateHlsSource({
    ...(body as PlaybackData),
    streaming: {
      ...(body as PlaybackData).streaming,
      masterPlaylist: normalizedMaster,
    },
    video: {
      ...(body as PlaybackData).video,
      defaultQuality: body.video.defaultQuality ?? "auto",
      qualities: normalizedQualities,
    },
    audio: {
      ...(body as PlaybackData).audio,
      tracks: normalizedTracks,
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
    const refined = await refinePlaybackLadder(playback, fetch, request.signal);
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
    if (request.signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 499 });
    }
    if (
      error instanceof Error &&
      error.message === "No playable video renditions are available on the CDN."
    ) {
      return NextResponse.json(
        { error: "No playable video renditions are available" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "Failed to refine playback ladder" },
      { status: 502 },
    );
  }
}