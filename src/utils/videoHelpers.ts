import {
  sbpTypeToMediaPathFolder,
  normalizeSbpContentType,
  type SbpContentType,
} from "@/constants/contentTypes";
import type { Asset } from "@/types/movie";
import { SubtitleCue } from "@/types/video";
import { config } from "@/lib/env/env";

export function buildContentPreviewPath(
  contentId: string | number,
  contentType?: SbpContentType | string | null,
): string {
  const folder = sbpTypeToMediaPathFolder(contentType);
  return `${folder}/${contentId}/preview/preview.mp4`;
}

function pickAssetKeyValue(asset?: Asset): string | undefined {
  if (!asset?.keys?.length) return undefined;
  const value = asset.keys[0]?.value?.trim();
  return value || undefined;
}

function findAssetByType(
  assets: Asset[] | undefined,
  type: string,
): Asset | undefined {
  if (!assets?.length) return undefined;
  const normalized = type.toUpperCase();
  return assets.find(
    (item) => String(item.type).toUpperCase() === normalized,
  );
}

/** Asset types on content/banner, in strict preview priority (before playback preview + BTS). */
export const PREVIEW_VIDEO_ASSET_TYPES = [
  "TRAILER",
  "TEASER",
  "CLIP",
] as const;

/**
 * Preview playback priority:
 * TRAILER → TEASER → CLIP → playback `preview.path` → PREVIEW asset →
 * `{folder}/{id}/preview/preview.mp4` → BTS.
 * {@link PreviewVideo} plays HLS (`.m3u8`) or progressive (`.mp4`, etc.) from the resolved URL.
 */
/** Minimal fields shared by banner, hover card, and title dialog for preview selection. */
export interface PreviewVideoContent {
  id: string | number;
  contentType?: SbpContentType | string | null;
  assets?: Asset[];
}

export function previewAssetsFingerprint(assets?: Asset[]): string {
  if (!assets?.length) return "";
  return assets
    .map((asset) => {
      const keys = (asset.keys ?? [])
        .map((key) => key.value?.trim() ?? "")
        .filter(Boolean)
        .join(",");
      return `${String(asset.type).toUpperCase()}:${keys}`;
    })
    .sort()
    .join("|");
}

export function resolvePreviewVideoPath(options: {
  contentId?: string | number;
  contentType?: SbpContentType | string | null;
  assets?: Asset[];
  /** From playback API `preview.path` (MP4 or HLS). */
  playbackPreviewPath?: string | null;
}): string | null {
  const { contentId, contentType, assets, playbackPreviewPath } = options;
  const sbpType = normalizeSbpContentType(
    typeof contentType === "string" ? contentType : contentType ?? undefined,
  );

  for (const assetType of PREVIEW_VIDEO_ASSET_TYPES) {
    const value = pickAssetKeyValue(findAssetByType(assets, assetType));
    if (value) return value;
  }

  const playbackPreview = playbackPreviewPath?.trim();
  if (playbackPreview) return playbackPreview;

  const previewAssetValue = pickAssetKeyValue(
    findAssetByType(assets, "PREVIEW"),
  );
  if (previewAssetValue) return previewAssetValue;

  if (contentId) {
    return buildContentPreviewPath(contentId, sbpType ?? contentType);
  }

  const btsValue = pickAssetKeyValue(findAssetByType(assets, "BTS"));
  return btsValue ?? null;
}

export function resolvePreviewVideoPathFromContent(
  content: PreviewVideoContent | null | undefined,
  playbackPreviewPath?: string | null,
): string | null {
  if (!content?.id) return null;
  return resolvePreviewVideoPath({
    contentId: content.id,
    contentType: content.contentType,
    assets: content.assets,
    playbackPreviewPath,
  });
}

export function resolvePreviewVideoUrlForContent(
  content: PreviewVideoContent | null | undefined,
): string | null {
  const path = resolvePreviewVideoPathFromContent(content);
  return path ? constructVideoUrl(path) : null;
}

/** Fraction of duration buffered ahead of the current playhead (0–1). */
export function getPlaybackBufferRatio(video: HTMLVideoElement): number {
  const { duration, currentTime, buffered } = video;
  if (!duration || !Number.isFinite(duration)) return 0;

  let bufferEnd = currentTime;
  for (let i = 0; i < buffered.length; i++) {
    if (buffered.start(i) <= currentTime && currentTime <= buffered.end(i)) {
      bufferEnd = buffered.end(i);
      break;
    }
  }

  return Math.min(1, Math.max(0, bufferEnd / duration));
}

export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

function stripVttTags(text: string): string {
  return text.replace(/<\/?[^>]+>/g, "");
}

export function parseVTT(vttText: string): SubtitleCue[] {
  const cues: SubtitleCue[] = [];
  const lines = vttText.replace(/\r\n/g, "\n").split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (
      line === "STYLE" ||
      line === "REGION" ||
      line === "NOTE" ||
      line.startsWith("NOTE ")
    ) {
      i++;
      while (i < lines.length && lines[i].trim() !== "") {
        i++;
      }
      continue;
    }

    if (line.includes("-->")) {
      const [startStr, endStr] = line.split("-->").map((s) => s.trim());
      const start = parseVTTTimestamp(startStr);
      const end = parseVTTTimestamp(endStr);

      i++;
      let text = "";
      while (i < lines.length && lines[i].trim() !== "") {
        const cleaned = stripVttTags(lines[i].trim());
        if (cleaned) {
          text += (text ? "\n" : "") + cleaned;
        }
        i++;
      }

      if (text) {
        cues.push({ start, end, text });
      }
    }
    i++;
  }

  return cues;
}

export function parseVTTTimestamp(timestamp: string): number {
  const clean = timestamp.trim().split(/\s+/)[0] ?? "";
  const parts = clean.split(":");
  if (parts.length === 3) {
    const hours = parseFloat(parts[0]);
    const minutes = parseFloat(parts[1]);
    const seconds = parseFloat(parts[2].replace(",", "."));
    if (!Number.isFinite(hours) || !Number.isFinite(minutes) || !Number.isFinite(seconds)) {
      return 0;
    }
    return hours * 3600 + minutes * 60 + seconds;
  }
  if (parts.length === 2) {
    const minutes = parseFloat(parts[0]);
    const seconds = parseFloat(parts[1].replace(",", "."));
    if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) {
      return 0;
    }
    return minutes * 60 + seconds;
  }
  return 0;
}

export function getCurrentSubtitle(
  cues: SubtitleCue[],
  currentTime: number,
): string {
  const currentCue = cues.find(
    (cue) => currentTime >= cue.start && currentTime <= cue.end,
  );
  return currentCue ? currentCue.text : "";
}

export function getCdnOrigin(): string | null {
  try {
    return new URL(config.customApi.imageBaseUrl).origin;
  } catch {
    return null;
  }
}

function readCdnProxyEnvFlag(): "true" | "false" | null {
  const flag = process.env.NEXT_PUBLIC_PROXY_CDN_MEDIA;
  if (flag === "true") return "true";
  if (flag === "false") return "false";
  return null;
}

/** Proxy all CDN media through `/cdn/*` (explicit opt-in/out via env). */
export function shouldProxyCdnMediaInBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const flag = readCdnProxyEnvFlag();
  if (flag === "false") return false;
  if (flag === "true") return true;
  return false;
}

/**
 * Optional same-origin `/cdn/*` rewrite (off by default).
 * Playback and previews use {@link config.customApi.imageBaseUrl} directly.
 */
export function shouldProxyCdnHlsInBrowser(_pathOrUrl?: string): boolean {
  return shouldProxyCdnMediaInBrowser();
}

export function maybeProxyCdnMediaUrl(url: string): string {
  if (!url || !shouldProxyCdnMediaInBrowser()) return url;

  const cdnOrigin = getCdnOrigin();
  if (
    cdnOrigin &&
    (url.startsWith(`${cdnOrigin}/`) || url.startsWith(`${cdnOrigin}?`))
  ) {
    const path = url.slice(cdnOrigin.length).replace(/^\//, "");
    return `/cdn/${path}`;
  }

  return url;
}

export type PlaybackStreamKind = "hls" | "progressive";

export function isHlsMediaPath(pathOrUrl: string): boolean {
  const path = pathOrUrl.split("?")[0]?.split("#")[0]?.toLowerCase() ?? "";
  return path.includes(".m3u8");
}

export function inferPlaybackStreamKind(pathOrUrl: string): PlaybackStreamKind {
  const path = pathOrUrl.split("?")[0]?.split("#")[0]?.toLowerCase() ?? "";
  if (isHlsMediaPath(path)) return "hls";
  if (/\.(mp4|webm|mov)$/i.test(path)) {
    return "progressive";
  }
  return "hls";
}

/**
 * Uses absolute URLs from the playback API as-is; builds CDN URLs only for relative paths.
 */
export function resolveMediaUrl(pathOrUrl: string, baseUrl?: string): string {
  return constructVideoUrl(pathOrUrl, baseUrl);
}

/** URL passed to hls.js or <video> after ladder refinement (CDN absolute or same-origin API). */
export function resolvePlaybackLoadUrl(
  masterPlaylistPath: string,
  playbackSourceUrl?: string,
): string {
  const resolved = playbackSourceUrl?.trim();
  if (resolved) {
    if (
      resolved.startsWith("http://") ||
      resolved.startsWith("https://") ||
      resolved.startsWith("/")
    ) {
      return resolved;
    }
    return resolveMediaUrl(resolved);
  }
  return resolveMediaUrl(masterPlaylistPath);
}

export function constructVideoUrl(basePath: string, baseUrl?: string): string {
  if (!basePath) return "";
  if (basePath.startsWith("http://") || basePath.startsWith("https://")) {
    return maybeProxyCdnMediaUrl(basePath);
  }

  const path = basePath.startsWith("/") ? basePath.substring(1) : basePath;
  if (shouldProxyCdnMediaInBrowser()) {
    return `/cdn/${path}`;
  }

  const url = baseUrl || config.customApi.imageBaseUrl;
  const normalizedBase = url.endsWith("/") ? url : `${url}/`;
  return `${normalizedBase}${path}`;
}

export function constructApiAssetUrl(assetPath: string): string {

  return constructVideoUrl(assetPath);
}

export function isHLSSupported(): boolean {
  if (typeof window === "undefined") return false;

  const video = document.createElement("video");
  return video.canPlayType("application/vnd.apple.mpegurl") !== "";
}

export function clampVolume(volume: number): number {
  return Math.max(0, Math.min(1, volume));
}
