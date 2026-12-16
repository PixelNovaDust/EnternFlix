import {
  normalizeSbpContentType,
  type SbpContentType,
} from "@/constants/contentTypes";
import type { Asset, AssetType, ContentBanner, Movie } from "@/types/movie";
import type {
  BannerResponseData,
  ContentApiAsset,
  ContentApiAssetKey,
  ContentApiDocument,
} from "@/types/contentApi";
import { normalizeTitleSeasonsFromApi } from "@/services/content/titleEpisodes";
import { toSlug } from "@/utils/slug";

export type PublicAssetKey = ContentApiAssetKey;
export type PublicAsset = ContentApiAsset;
export type PublicContent = ContentApiDocument;
export type PublicBanner = BannerResponseData;

export type PublicContentList = PublicContent[] | null;

const ASSET_PRIORITY: AssetType[] = [
  "CLIP",
  "TRAILER",
  "TEASER",
  "PROMO",
  "BTS",
];

const toRefs = (
  values: string[] | undefined,
): Array<{ id: string; name: string }> | undefined => {
  if (!values) return undefined;
  return values.map((name, index) => ({
    id: toSlug(name) || `item-${index + 1}`,
    name,
  }));
};

const toContentType = (value?: string): SbpContentType | undefined =>
  normalizeSbpContentType(value);

const toAssetType = (value?: string): AssetType | undefined => {
  const normalized = value?.toUpperCase();
  if (
    normalized === "TRAILER" ||
    normalized === "TEASER" ||
    normalized === "CLIP" ||
    normalized === "PREVIEW" ||
    normalized === "PROMO" ||
    normalized === "BTS"
  ) {
    return normalized;
  }
  return undefined;
};

export function normalizeAssets(assets?: PublicAsset[]): Asset[] | undefined {
  if (!Array.isArray(assets) || assets.length === 0) return undefined;

  const normalized = assets.flatMap((asset) => {
    const type = toAssetType(asset.type?.trim());
    if (!type || !Array.isArray(asset.keys) || asset.keys.length === 0) {
      return [];
    }

    const keys = asset.keys
      .filter((key) => typeof key?.value === "string" && key.value.trim())
      .map((key, index) => ({
        id: key.title?.trim() || `${type}-${index + 1}`,
        value: key.value.trim(),
      }));

    return keys.length > 0 ? [{ type, keys } satisfies Asset] : [];
  });

  return normalized.length > 0 ? normalized : undefined;
}

export function pickPrimaryAssetUrl(assets?: Asset[]): string | undefined {
  if (!assets?.length) return undefined;

  for (const type of ASSET_PRIORITY) {
    const match = assets.find((asset) => asset.type === type);
    const value = match?.keys?.[0]?.value?.trim();
    if (value) return value;
  }

  return assets[0]?.keys?.[0]?.value?.trim() || undefined;
}

export function normalizeContent(content: PublicContent): Movie {
  const assets = normalizeAssets(content.assets);

  return {
    id: String(content.id),
    slug: content.slug?.trim() || undefined,
    title: content.title?.trim() || "Untitled",
    overview: content.overview,
    backdropPath:
      content.backdrop?.trim() || content.backdropPath?.trim() || null,
    assetUrl: pickPrimaryAssetUrl(assets),
    assets,
    adult: content.adult,
    contentRating: content.contentRating,
    contentType: toContentType(content.contentType),
    releaseDate: content.releaseDate,
    lastAirDate: content.lastAirDate ?? undefined,
    originalLanguage: content.originalLanguage,
    originCountry: content.originCountry,
    runtime: content.runtime,
    tagline: content.tagline,
    casts: toRefs(content.casts),
    genres: toRefs(content.genre),
    tags: toRefs(content.tags),
    moodTags: toRefs(content.moodTags),
    studios: toRefs(content.studios),
    stats: content.stats,
    numberOfSeasons: content.numberOfSeasons,
    seasons: normalizeTitleSeasonsFromApi(content.seasons),
  };
}

export function extractContentItems(payload: PublicContentList): Movie[] {
  return Array.isArray(payload) ? payload.map(normalizeContent) : [];
}

export function normalizeBanner(
  payload: PublicBanner | null,
): ContentBanner | null {
  if (!payload) return null;

  const content = normalizeContent(payload);

  return {
    id: content.id,
    slug: content.slug,
    backdropUrl: content.backdropPath?.trim() || "",
    overview: content.overview?.trim() || "",
    title: content.title?.trim() || "Untitled",
    contentRating: content.contentRating,
    contentType: content.contentType,
    assets: content.assets,
  };
}
