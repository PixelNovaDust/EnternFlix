/**
 * Public content API payloads (`GET contents/banner`, `GET contents/{id}`, discover rows).
 */

/** Entry in `assets[].keys[]` */
export interface ContentApiAssetKey {
  /** Human label, e.g. `"Trailer - Official"` */
  title?: string;
  /** Relative CDN path or absolute URL to HLS (`.m3u8`) or media */
  value: string;
}

export interface ContentApiAsset {
  /** e.g. `TRAILER`, `TEASER`, `CLIP`, `PREVIEW`, `BTS` */
  type?: string;
  keys?: ContentApiAssetKey[];
}

export interface ContentApiDocument {
  id: number | string;
  slug?: string;
  title?: string;
  overview?: string;
  backdrop?: string | null;
  backdropPath?: string | null;
  assets?: ContentApiAsset[];
  adult?: boolean;
  contentRating?: string;
  contentType?: string;
  releaseDate?: string;
  lastAirDate?: string | null;
  originalLanguage?: string;
  originCountry?: string[];
  runtime?: number;
  tagline?: string;
  casts?: string[];
  genre?: string[];
  tags?: string[];
  moodTags?: string[];
  studios?: string[];
  stats?: {
    totalViews?: number;
    totalLikes?: number;
    averageRating?: number;
  };
  /** Optional series payload from `GET contents/{id}` */
  seasons?: unknown;
  numberOfSeasons?: number;
}

/** `GET contents/banner` → `ApiResponse<BannerResponseData>` */
export type BannerResponseData = ContentApiDocument;