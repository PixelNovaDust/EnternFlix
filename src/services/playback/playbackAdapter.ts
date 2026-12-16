import type { WatchRouteScope } from "@/constants/contentTypes";
import { normalizePlaybackScope } from "@/constants/contentTypes";
import { config } from "@/lib/env/env";
import type {
  PlaybackData,
  PlaybackPreview,
  PlaybackSeekSprite,
  PlaybackThumbnail,
  SubtitleTrack,
  VideoQuality,
} from "@/types/playback";
import { withImmediateHlsSource } from "@/lib/video/playbackSource";
import {
  absolutizeMediaReference,
  normalizeMediaReference,
  toRelativeMediaPath,
} from "@/utils/mediaPath";
import { inferPlaybackStreamKind, isHlsMediaPath } from "@/utils/videoHelpers";

export interface PublicPlaybackStreaming {
  type?: string;
  masterPlaylist?: string;
  /** Backend completed ladder probes; client must not re-probe. */
  ladderValidated?: boolean;
  manifestRevision?: string;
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

export interface PublicPlaybackPreview {
  path?: string;
  durationSec?: number;
  startSec?: number;
}

export interface PublicPlaybackSprite {
  image?: string;
  vtt?: string;
}

export interface PublicPlaybackSubtitleTrack {
  id?: string;
  language?: string;
  label?: string;
  url?: string;
  format?: string;
  default?: boolean;
}

export interface PublicPlaybackSubtitles {
  defaultTrackId?: string | null;
  tracks?: PublicPlaybackSubtitleTrack[];
}

export interface PublicPlaybackPayload {
  contentType?: string;
  watchScope?: string;
  pathFolder?: string;
  defaultLanguage?: string;
  duration?: number;
  maxResolution?: string;
  streaming?: PublicPlaybackStreaming;
  video?: PublicPlaybackVideo;
  audio?: PublicPlaybackAudio;
  thumbnails?: PublicPlaybackThumbnail[];
  poster?: string;
  preview?: PublicPlaybackPreview;
  sprite?: PublicPlaybackSprite;
  subtitles?: PublicPlaybackSubtitles;
  /** Top-level alias for {@link PublicPlaybackStreaming.ladderValidated}. */
  ladderValidated?: boolean;
  manifestRevision?: string;
}

function resolveScopeFromPayload(
  payload: PublicPlaybackPayload,
  fallback?: WatchRouteScope,
): WatchRouteScope | undefined {
  const fromWatchScope = normalizePlaybackScope(payload.watchScope);
  if (fromWatchScope) return fromWatchScope;
  const folder = payload.pathFolder?.trim().toLowerCase();
  if (folder === "scenes") return "scene";
  if (folder === "movies") return "movie";
  if (folder === "tv") return "tv";
  return fallback;
}

function rewritePath(scope: WatchRouteScope | undefined, path: string): string {
  return absolutizeMediaReference(path, scope, config.customApi.imageBaseUrl);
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
  const relative = toRelativeMediaPath(masterPlaylist);
  const match = relative.match(MEDIA_ROOT_SEGMENT);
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

function normalizeSeekSprite(
  sprite: PublicPlaybackSprite | undefined,
  scope?: WatchRouteScope,
): PlaybackSeekSprite | undefined {
  const image = sprite?.image?.trim();
  const vtt = sprite?.vtt?.trim();
  if (!image || !vtt) return undefined;
  return {
    imageUrl: rewritePath(scope, image),
    vttUrl: rewritePath(scope, vtt),
  };
}

function normalizeSubtitles(
  payload: PublicPlaybackSubtitles | undefined,
  scope?: WatchRouteScope,
):
  | {
      tracks: SubtitleTrack[];
      defaultTrackId: string | null;
    }
  | undefined {
  const tracks = (payload?.tracks ?? [])
    .filter((track) => track?.url?.trim())
    .map((track) => {
      const url = rewritePath(scope, track.url!.trim());
      const id = track.id?.trim() || `${track.language || "sub"}-${url}`;
      return {
        id,
        label: track.label?.trim() || track.language?.trim() || "Subtitles",
        language: track.language?.trim() || "und",
        format: track.format?.trim() || "vtt",
        url,
        default: Boolean(track.default),
      };
    });
  if (tracks.length === 0) return undefined;
  const defaultFromPayload = payload?.defaultTrackId?.trim();
  const defaultTrackId =
    defaultFromPayload ||
    tracks.find((t) => t.default)?.id ||
    tracks[0]!.id;
  return { tracks, defaultTrackId };
}

function normalizePreview(
  preview: PublicPlaybackPreview | undefined,
  scope?: WatchRouteScope,
): PlaybackPreview | undefined {
  const path = preview?.path?.trim();
  if (!preview || !path) return undefined;
  const normalized: PlaybackPreview = {
    path: rewritePath(scope, path),
  };
  if (
    typeof preview.durationSec === "number" &&
    preview.durationSec > 0
  ) {
    normalized.durationSec = preview.durationSec;
  }
  if (typeof preview.startSec === "number" && preview.startSec >= 0) {
    normalized.startSec = preview.startSec;
  }
  return normalized;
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

  const scope = resolveScopeFromPayload(payload, options?.scope);
  const mediaBase = config.customApi.imageBaseUrl;
  const scopedMaster = normalizeMediaReference(masterRaw, scope, mediaBase);
  const masterPlaylist = absolutizeMediaReference(
    resolveStreamingMasterPath(scopedMaster, payload.streaming?.type),
    scope,
    mediaBase,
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

  const subtitles = normalizeSubtitles(payload.subtitles, scope);

  const playback: PlaybackData = {
    durationSec,
    defaultLanguage: payload.defaultLanguage?.trim(),
    maxResolution: payload.maxResolution?.trim(),
    streaming: {
      type: streamKind === "hls" ? "HLS" : "MP4",
      masterPlaylist,
      ladderValidated: Boolean(
        payload.ladderValidated ?? payload.streaming?.ladderValidated,
      ),
      manifestRevision:
        payload.manifestRevision?.trim() ||
        payload.streaming?.manifestRevision?.trim() ||
        undefined,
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
    seekSprite: normalizeSeekSprite(payload.sprite, scope),
    preview: normalizePreview(payload.preview, scope),
    subtitles,
  };

  return withImmediateHlsSource(playback);
}