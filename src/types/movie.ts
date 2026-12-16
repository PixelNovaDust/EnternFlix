
import type { SbpContentType } from "@/constants/contentTypes";
import type { ContentRating } from "@/constants/contentRating";

export interface Genre {
  id: string;
  name: string;
}

export interface Cast {
  id: string;
  name: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface Studio {
  id: string;
  name: string;
}

export interface Audit {
  createdAt: string;
  version: number;
  isDeleted: boolean;
}

export type AssetType =
  | "TRAILER"
  | "TEASER"
  | "CLIP"
  | "PREVIEW"
  | "PROMO"
  | "BTS";

export interface AssetKey {
  id: string;
  value: string;
}

export interface Asset {
  type: AssetType;
  keys: AssetKey[];
}

import type { TitleSeason } from "@/services/content/titleEpisodes";

export interface Movie {
  id: string;
  slug?: string;
  title?: string;
  overview?: string;
  backdropPath: string | null;
  assetUrl?: string;
  releaseDate?: string;
  firstAirDate?: string;
  adult?: boolean;
  contentRating?: ContentRating | string;
  originalLanguage?: string;
  genres?: Genre[];
  casts?: Cast[];
  tags?: Tag[];
  contentType?: SbpContentType;
  originCountry?: string[];
  moodTags?: Tag[];
  assets?: Asset[];

  numberOfSeasons?: number;
  numberOfEpisodes?: number;
  seasons?: TitleSeason[];
  lastAirDate?: string;

  runtime?: number;

  tagline?: string;
  studios?: Studio[];
  stats?: {
    totalViews?: number;
    totalLikes?: number;
    averageRating?: number;
  };

  audit?: Audit;
}

export interface Person {
  id: string;
  slug: string;
  name: string;
  stageName?: string;
  legalName?: string;
  bio?: string;
  birthDate?: string;
  birthPlace?: string;
  nationality?: string;
  gender?: string;
  height?: number;
  weight?: number;
  verified: boolean;
  debutYear?: number;
  careerStatus?: string;
  retiredYear?: number | null;
  lastActiveYear?: number;
  profile?: string | null;
  backdrop?: string | null;
  aliases?: string[];
  measurements?: {
    bust?: number;
    waist?: number;
    hips?: number;
    unit?: string;
    bodyType?: string;
    eyeColor?: string;
    hairColor?: string;
  };
  categories?: string[];
  tags?: string[];
  specialties?: string[];
  roles?: string[];
  career?: {
    startYear?: number;
    previousProfession?: string;
    details?: string;
    highlights?: string[];
    knownFor?: string[];
    featuredContent?: string[];
  };
  socialPresence?: Array<{
    platformId?: number | string;
    platformSlug?: string;
    platform?: string;
    username: string;
    verified: boolean;
    available: boolean;
  }>;
}

export interface PersonListItem {
  id: string;
  slug: string;
  name: string;
  verified: boolean;
  profile?: string | null;
}

export type PersonsSearchPagination = import("@/types/api").PaginationMeta;

export interface PersonsSearchPage {
  results: PersonListItem[];
  pagination: PersonsSearchPagination;
  requestedPage: number;
}

export interface SearchWarning {
  scope: string;
  code: string;
  message: string;
}

export interface SearchContentBucket {
  results: Movie[];
  count: number;
  page: number;
  pageSize: number;
}

export interface SearchResponseData {
  content: SearchContentBucket;
  warnings?: SearchWarning[];
}

export interface ContentBanner {
  id: string;
  slug?: string;
  backdropUrl: string;
  overview: string;
  title: string;
  contentRating?: string;
  contentType?: SbpContentType;
  assets?: Asset[];
}

export type SearchResponse =
  import("@/types/api").ApiResponse<SearchResponseData>;
