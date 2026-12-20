
const encPath = (value: string | number): string =>
  encodeURIComponent(String(value));

const encQuery = (value: string | number): string =>
  encodeURIComponent(String(value)).replace(/%20/g, "+");

import {
  normalizePlaybackScope,
  playbackScopeToMediaPathFolder,
  type SbpContentType,
  type WatchRouteScope,
} from "@/constants/contentTypes";

const requests = {

  fetchBanner: (contentType?: SbpContentType) =>
    contentType
      ? `contents/banner?contentType=${encQuery(contentType)}`
      : "contents/banner",

  fetchDiscover: (
    type: string = "latest",
    content: string = "all",
    options?: { page?: number; size?: number; sort?: string },
  ) => {
    const params = [
      `type=${encQuery(type)}`,
      `page=${options?.page ?? 1}`,
      `size=${options?.size ?? 20}`,
    ];
    if (content !== "all") params.push(`content=${encQuery(content)}`);
    if (options?.sort) params.push(`sort=${encQuery(options.sort)}`);
    return `contents/discover?${params.join("&")}`;
  },

  fetchContentById: (id: string | number) => `contents/${encPath(id)}`,

  fetchPersons: (
    options: {
      page?: number;
      size?: number;
      sort?: "alphabetical" | "recent" | "latest";
      direction?: "asc" | "desc";
    } = {},
  ) => {
    const params = [
      `page=${options.page ?? 1}`,
      `size=${options.size ?? 20}`,
    ];
    const sort = options.sort;
    const direction = options.direction;
    const isDefaultSort =
      (!sort || sort === "alphabetical") &&
      (!direction || direction === "asc");

    if (!isDefaultSort) {
      if (sort) params.push(`sort=${encQuery(sort)}`);
      if (direction) params.push(`direction=${encQuery(direction)}`);
    }

    return `persons?${params.join("&")}`;
  },

  fetchPersonsSearch: (
    query: string,
    options: {
      sort?: "alphabetical" | "recent" | "latest";
      direction?: "asc" | "desc";
      page?: number;
      size?: number;
    } = {},
  ) => {
    const params = [
      `q=${encQuery(query)}`,
      `sort=${encQuery(options.sort ?? "alphabetical")}`,
      `direction=${encQuery(options.direction ?? "asc")}`,
      `page=${options.page ?? 1}`,
      `size=${options.size ?? 20}`,
    ];

    return `search/persons?${params.join("&")}`;
  },

  fetchSearchPersons: (
    query: string,
    options: {
      sort?: string;
      direction?: "asc" | "desc";
      page?: number;
      size?: number;
      category?: string;
      specialty?: string;
    } = {},
  ) => {
    const params: string[] = [];
    const trimmed = query.trim();
    if (trimmed) params.push(`q=${encQuery(trimmed)}`);
    if (options.category) params.push(`category=${encQuery(options.category)}`);
    if (options.specialty) params.push(`specialty=${encQuery(options.specialty)}`);
    if (options.sort) params.push(`sort=${encQuery(options.sort)}`);
    if (options.direction) params.push(`direction=${encQuery(options.direction)}`);
    params.push(`page=${options.page ?? 1}`);
    params.push(`size=${options.size ?? 20}`);
    return `search/persons?${params.join("&")}`;
  },

  fetchSearchContents: (
    options: {
      q?: string;
      genre?: string;
      taxonomy?: string;
      studio?: string;
      person?: string;
      contentType?: string;
      sort?: string;
      direction?: "asc" | "desc";
      page?: number;
      size?: number;
    } = {},
  ) => {
    const params: string[] = [];
    if (options.q?.trim()) params.push(`q=${encQuery(options.q.trim())}`);
    if (options.genre) params.push(`genre=${encQuery(options.genre)}`);
    if (options.taxonomy) params.push(`taxonomy=${encQuery(options.taxonomy)}`);
    if (options.studio) params.push(`studio=${encQuery(options.studio)}`);
    if (options.person) params.push(`person=${encQuery(options.person)}`);
    if (options.contentType) {
      params.push(`contentType=${encQuery(options.contentType)}`);
    }
    if (options.sort) params.push(`sort=${encQuery(options.sort)}`);
    if (options.direction) params.push(`direction=${encQuery(options.direction)}`);
    params.push(`page=${options.page ?? 1}`);
    params.push(`size=${options.size ?? 20}`);
    return `search/contents?${params.join("&")}`;
  },

  fetchGlobalSearch: (
    options: {
      q?: string;
      category?: string;
      specialty?: string;
      genre?: string;
      taxonomy?: string;
      studio?: string;
      person?: string;
      contentType?: string;
      sort?: string;
      direction?: "asc" | "desc";
      page?: number;
      size?: number;
    } = {},
  ) => {
    const params: string[] = [];
    if (options.q?.trim()) params.push(`q=${encQuery(options.q.trim())}`);
    if (options.category) params.push(`category=${encQuery(options.category)}`);
    if (options.specialty) params.push(`specialty=${encQuery(options.specialty)}`);
    if (options.genre) params.push(`genre=${encQuery(options.genre)}`);
    if (options.taxonomy) params.push(`taxonomy=${encQuery(options.taxonomy)}`);
    if (options.studio) params.push(`studio=${encQuery(options.studio)}`);
    if (options.person) params.push(`person=${encQuery(options.person)}`);
    if (options.contentType) {
      params.push(`contentType=${encQuery(options.contentType)}`);
    }
    if (options.sort) params.push(`sort=${encQuery(options.sort)}`);
    if (options.direction) params.push(`direction=${encQuery(options.direction)}`);
    params.push(`page=${options.page ?? 1}`);
    params.push(`size=${options.size ?? 20}`);
    return `search?${params.join("&")}`;
  },

  fetchSearchSuggest: (
    q: string,
    options?: { scope?: "all" | "person" | "persons" | "content" | "contents"; limit?: number },
  ) => {
    const params = [`q=${encQuery(q.trim())}`];
    if (options?.scope) params.push(`scope=${encQuery(options.scope)}`);
    if (options?.limit != null) params.push(`limit=${options.limit}`);
    return `search/suggest?${params.join("&")}`;
  },

  fetchPersonById: (id: string | number) => `persons/${encPath(id)}`,

  fetchSocialPlatformById: (id: string | number) =>
    `social-platforms/${encPath(id)}`,

  fetchTaxonomies: () => "taxonomies",

  fetchPlayback: (
    contentType: WatchRouteScope | string,
    contentId: string,
    seasonId?: string | null,
    episodeId?: string | null,
  ) => {
    const scope = normalizePlaybackScope(contentType) ?? "movie";
    const folder = playbackScopeToMediaPathFolder(scope);
    const base = `playback/${encPath(folder)}/${encPath(contentId)}`;
    if (scope === "tv" && seasonId && episodeId) {
      return `${base}?season=${encQuery(seasonId)}&episode=${encQuery(episodeId)}`;
    }
    return base;
  },
};

export default requests;
