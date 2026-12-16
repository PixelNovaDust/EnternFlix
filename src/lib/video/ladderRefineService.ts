import type { PlaybackData, VideoQuality } from "@/types/playback";
import { config } from "@/lib/env/env";
import { isCanonicalMasterPlaylistPath, toRelativeMediaPath } from "@/utils/mediaPath";
import { resolveMediaUrl } from "@/utils/videoHelpers";
import { absolutizeHlsMasterPlaylist } from "./absolutizeHlsMaster";
import { LADDER_REFINE_TIMEOUTS, HLS_MASTER_HTTP_CACHE_SEC } from "./ladderRefineConstants";
import {
  buildFilteredHlsMaster,
  joinMediaPath,
  masterDirectoryFromPath,
  parseHlsMasterPlaylist,
  resolvePlaylistUri,
  type HlsMasterVariant,
} from "./hlsMasterPlaylist";
import { isMediaUrlReachable, type MediaProbeFetch } from "./probeMediaUrl";

export const HLS_MASTER_REFINE_API_PATH = "/api/media/hls-master";

export function isAllowedMasterPlaylistPath(path: string): boolean {
  return isCanonicalMasterPlaylistPath(path);
}

export function relativeMasterPlaylistPath(path: string): string {
  return toRelativeMediaPath(path).replace(/^\//, "").trim();
}

export function shouldSkipClientLadderRefine(playback: PlaybackData): boolean {
  return Boolean(playback.streaming.ladderValidated);
}

export function cdnAbsoluteUrl(relativePath: string): string {
  const path = relativePath.replace(/^\//, "");
  const base = config.customApi.imageBaseUrl;
  const normalized = base.endsWith("/") ? base : `${base}/`;
  return `${normalized}${path}`;
}

function qualityMatchesVariant(quality: VideoQuality, variant: HlsMasterVariant): boolean {
  const qPath = quality.playlist.replace(/^\//, "");
  const vUri = variant.uri.replace(/^\//, "");
  if (qPath === vUri) return true;
  if (qPath.endsWith(vUri) || vUri.endsWith(qPath)) return true;
  const qName = quality.name.trim().toLowerCase();
  if (!qName) return false;
  return vUri.toLowerCase().includes(qName);
}

function pickDefaultQualityName(
  qualities: VideoQuality[],
  preferred: string | undefined,
): string {
  if (preferred?.trim()) {
    const hit = qualities.find(
      (q) => q.name.trim().toLowerCase() === preferred.trim().toLowerCase(),
    );
    if (hit) return hit.name;
  }
  return qualities[qualities.length - 1]?.name ?? "auto";
}

export async function filterReachableVariants(
  masterAbsoluteUrl: string,
  variants: HlsMasterVariant[],
  fetchImpl: MediaProbeFetch,
): Promise<HlsMasterVariant[]> {
  const checks = await Promise.all(
    variants.map(async (variant) => {
      const absolute = resolvePlaylistUri(masterAbsoluteUrl, variant.uri);
      const ok = await isMediaUrlReachable(
        absolute,
        fetchImpl,
        LADDER_REFINE_TIMEOUTS.PROBE_MS,
      );
      return ok ? variant : null;
    }),
  );
  return checks.filter((v): v is HlsMasterVariant => v !== null);
}

async function filterApiQualities(
  qualities: VideoQuality[],
  fetchImpl: MediaProbeFetch,
): Promise<VideoQuality[]> {
  const checks = await Promise.all(
    qualities.map(async (quality) => {
      const absolute = resolveMediaUrl(quality.playlist);
      const ok = await isMediaUrlReachable(
        absolute,
        fetchImpl,
        LADDER_REFINE_TIMEOUTS.PROBE_MS,
      );
      return ok ? quality : null;
    }),
  );
  return checks.filter((q): q is VideoQuality => q !== null);
}

async function fetchMasterText(
  masterUrl: string,
  fetchImpl: MediaProbeFetch,
): Promise<string | null> {
  try {
    const res = await fetchImpl(masterUrl, {
      signal: AbortSignal.timeout(LADDER_REFINE_TIMEOUTS.MASTER_FETCH_MS),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

export interface RefinePlaybackLadderResult {
  playback: PlaybackData;
  playbackSourceUrl: string;
}

export async function refinePlaybackLadder(
  playback: PlaybackData,
  fetchImpl: MediaProbeFetch = fetch,
): Promise<RefinePlaybackLadderResult> {
  const masterRef = playback.streaming.masterPlaylist;
  const masterPath = relativeMasterPlaylistPath(masterRef);
  const masterUrl = resolveMediaUrl(masterRef);

  if (playback.streaming.type !== "HLS") {
    return { playback, playbackSourceUrl: masterUrl };
  }

  if (shouldSkipClientLadderRefine(playback)) {
    return { playback, playbackSourceUrl: masterUrl };
  }

  const apiQualities = playback.video.qualities ?? [];
  if (apiQualities.length > 0) {
    const availableFromApi = await filterApiQualities(apiQualities, fetchImpl);
    if (
      availableFromApi.length > 0 &&
      availableFromApi.length === apiQualities.length
    ) {
      const narrowedFromApi: PlaybackData = {
        ...playback,
        video: {
          ...playback.video,
          qualities: availableFromApi,
          defaultQuality: pickDefaultQualityName(
            availableFromApi,
            playback.video.defaultQuality,
          ),
        },
      };
      if (availableFromApi.length === 1) {
        return {
          playback: narrowedFromApi,
          playbackSourceUrl: resolveMediaUrl(availableFromApi[0]!.playlist),
        };
      }
      return {
        playback: narrowedFromApi,
        playbackSourceUrl: masterUrl,
      };
    }
  }

  const masterText = await fetchMasterText(masterUrl, fetchImpl);
  const mediaDir = masterDirectoryFromPath(masterPath);

  if (!masterText || masterText.includes("404")) {
    const available = await filterApiQualities(apiQualities, fetchImpl);
    if (available.length === 0) {
      throw new Error("No playable video renditions are available on the CDN.");
    }
    const narrowed: PlaybackData = {
      ...playback,
      video: {
        ...playback.video,
        qualities: available,
        defaultQuality: pickDefaultQualityName(
          available,
          playback.video.defaultQuality,
        ),
      },
    };
    const solePath = available.length === 1 ? available[0]!.playlist : masterPath;
    return {
      playback: narrowed,
      playbackSourceUrl:
        available.length === 1
          ? resolveMediaUrl(solePath)
          : resolveMediaUrl(available[available.length - 1]!.playlist),
    };
  }

  const parsed = parseHlsMasterPlaylist(masterText);
  if (parsed.variants.length === 0) {
    return { playback, playbackSourceUrl: masterUrl };
  }

  const reachable = await filterReachableVariants(
    masterUrl,
    parsed.variants,
    fetchImpl,
  );

  if (reachable.length === 0) {
    throw new Error("No playable video renditions are available on the CDN.");
  }

  let qualities = apiQualities;
  if (qualities.length > 0) {
    qualities = qualities.filter((q) =>
      reachable.some((v) => qualityMatchesVariant(q, v)),
    );
  } else {
    qualities = reachable.map((v) => ({
      name: v.resolution || v.uri,
      resolution: v.resolution || "",
      playlist: joinMediaPath(mediaDir, v.uri),
    }));
  }

  const narrowed: PlaybackData = {
    ...playback,
    video: {
      ...playback.video,
      qualities,
      defaultQuality: pickDefaultQualityName(qualities, playback.video.defaultQuality),
    },
  };

  if (reachable.length === parsed.variants.length) {
    return { playback: narrowed, playbackSourceUrl: masterUrl };
  }

  if (reachable.length === 1) {
    const variantPath = joinMediaPath(mediaDir, reachable[0]!.uri);
    return {
      playback: narrowed,
      playbackSourceUrl: resolveMediaUrl(variantPath),
    };
  }

  return {
    playback: narrowed,
    playbackSourceUrl: hlsMasterRefineApiUrl(
      masterPath,
      playback.streaming.manifestRevision,
    ),
  };
}

export function hlsMasterRefineApiUrl(
  masterPath: string,
  manifestRevision?: string,
): string {
  const relative = relativeMasterPlaylistPath(masterPath);
  const params = new URLSearchParams({ path: relative });
  if (manifestRevision?.trim()) {
    params.set("rev", manifestRevision.trim());
  }
  return `${HLS_MASTER_REFINE_API_PATH}?${params.toString()}`;
}

export type HlsMasterPlaylistBuildResult =
  | { ok: true; body: string; cacheControl: string }
  | { ok: false; status: number; message: string };

export async function buildHlsMasterPlaylistResponse(
  relativeMasterPath: string,
  fetchImpl: MediaProbeFetch = fetch,
): Promise<HlsMasterPlaylistBuildResult> {
  if (!isAllowedMasterPlaylistPath(relativeMasterPath)) {
    return { ok: false, status: 400, message: "Invalid master playlist path" };
  }

  const masterUrl = cdnAbsoluteUrl(relativeMasterPath);
  const masterText = await fetchMasterText(masterUrl, fetchImpl);
  if (!masterText) {
    return { ok: false, status: 502, message: "Failed to fetch master playlist" };
  }

  const parsed = parseHlsMasterPlaylist(masterText);
  const reachable = await filterReachableVariants(
    masterUrl,
    parsed.variants,
    fetchImpl,
  );

  if (reachable.length === 0) {
    return { ok: false, status: 404, message: "No playable renditions on CDN" };
  }

  const cacheControl = `public, max-age=${HLS_MASTER_HTTP_CACHE_SEC}`;
  if (reachable.length === parsed.variants.length) {
    return {
      ok: true,
      body: absolutizeHlsMasterPlaylist(masterText, masterUrl),
      cacheControl,
    };
  }

  return {
    ok: true,
    body: buildFilteredHlsMaster(parsed, reachable, (uri) =>
      resolvePlaylistUri(masterUrl, uri),
    ),
    cacheControl,
  };
}

export { HLS_MASTER_HTTP_CACHE_SEC };