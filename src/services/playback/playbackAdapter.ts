import type { WatchRouteScope } from "@/constants/contentTypes";
import { rewriteMediaPathToScope } from "@/constants/contentTypes";
import type { PlaybackData, PlaybackThumbnail, VideoQuality } from "@/types/playback";
import { inferPlaybackStreamKind, isHlsMediaPath } from "@/utils/videoHelpers";

export interface PublicPlaybackStreaming {
  type?: string;
  masterPlaylist?: string;
}

export interface PublicPlaybackVideoQuality {
  name?: string;
  resolution?: string;
  playlist?: string;
}

export interface PublicPlaybackVideo {
  defaultQuality?: string;
  qualities?: PublicPlaybackVideoQuality[];
}

export interface PublicPlaybackAudioTrack {
  id?: string;
  language?: string;
  label?: string;
  isDefault?: boolean;
  playlist?: string;
}

export interface PublicPlaybackAudio {
  defaultLanguage?: string;
  tracks?: PublicPlaybackAudioTrack[];
}

export interface PublicPlaybackThumbnail {
  path?: string;
  isPrimary?: boolean;
}

export interface PublicPlaybackPayload {
  defaultLanguage?: string;
  duration?: number;
  maxResolution?: string;
  streaming?: PublicPlaybackStreaming;
  video?: PublicPlaybackVideo;
  audio?: PublicPlaybackAudio;
  thumbnails?: PublicPlaybackThumbnail[];
}

function rewritePath(scope: WatchRouteScope | undefined, path: string): string {
  return scope ? rewriteMediaPathToScope(path, scope) : path;
}

const MEDIA_ROOT_SEGMENT =
  /^(movies|tv|scenes)\/([^/]+)\//i;

/** When the API marks HLS but points at a progressive asset path, use the canonical master. */
export function resolveStreamingMasterPath(
  masterPlaylist: string,
  streamingType?: string | null,
): string {
  const apiSaysHls = streamingType?.trim().toUpperCase() === "HLS";
  if (!apiSaysHls || isHlsMediaPath(masterPlaylist)) {
    return masterPlaylist;
  }
  const match = masterPlaylist.trim().replace(/^\//, "").match(MEDIA_ROOT_SEGMENT);
  if (!match) return masterPlaylist;
  const folder = match[1]!.toLowerCase();
  const contentId = match[2]!;
  return `${folder}/${contentId}/master.m3u8`;
}

function normalizeQualities(
  qualities: PublicPlaybackVideoQuality[] | undefined,
  scope?: WatchRouteScope,
): VideoQuality[] {
  if (!Array.isArray(qualities)) return [];
  return qualities
    .filter((item) => item?.playlist?.trim())
    .map((item) => {
      const playlist = item.playlist!.trim();
      return {
        name: item.name?.trim() || "auto",
        resolution: item.resolution?.trim() || "",
        playlist: rewritePath(scope, playlist),
      };
    });
}

function normalizeThumbnails(
  thumbnails: PublicPlaybackThumbnail[] | undefined,
  scope?: WatchRouteScope,
): PlaybackThumbnail[] {
  if (!Array.isArray(thumbnails)) return [];
  return thumbnails
    .filter((item) => item?.path?.trim())
    .map((item) => {
      const path = item.path!.trim();
      return {
        path: rewritePath(scope, path),
        isPrimary: Boolean(item.isPrimary),
      };
    });
}

export function normalizePlayback(
  payload: PublicPlaybackPayload | null | undefined,
  options?: { scope?: WatchRouteScope },
): PlaybackData | null {
  const masterRaw = payload?.streaming?.masterPlaylist?.trim();
  if (!payload || !masterRaw) {
    return null;
  }

  const scope = options?.scope;
  const rewrittenMaster = scope
    ? rewriteMediaPathToScope(masterRaw, scope)
    : masterRaw;
  const masterPlaylist = resolveStreamingMasterPath(
    rewrittenMaster,
    payload.streaming?.type,
  );
  const streamKind = inferPlaybackStreamKind(masterPlaylist);

  const audioTracks = (payload.audio?.tracks ?? [])
    .filter((track) => track?.id?.trim())
    .map((track) => {
      const playlist = track.playlist?.trim() || "";
      return {
        id: track.id!.trim(),
        language: track.language?.trim() || "und",
        label: track.label?.trim() || track.language?.trim() || "Audio",
        isDefault: Boolean(track.isDefault),
        playlist: playlist ? rewritePath(scope, playlist) : "",
      };
    });

  const durationSec =
    typeof payload.duration === "number" && payload.duration > 0
      ? payload.duration
      : 0;

  return {
    durationSec,
    defaultLanguage: payload.defaultLanguage?.trim(),
    maxResolution: payload.maxResolution?.trim(),
    streaming: {
      type: streamKind === "hls" ? "HLS" : "MP4",
      masterPlaylist,
    },
    video: {
      defaultQuality: payload.video?.defaultQuality?.trim() || "auto",
      qualities: normalizeQualities(payload.video?.qualities, scope),
    },
    audio: {
      defaultLanguage: payload.audio?.defaultLanguage?.trim(),
      tracks: audioTracks,
    },
    thumbnails: normalizeThumbnails(payload.thumbnails, scope),
  };
}