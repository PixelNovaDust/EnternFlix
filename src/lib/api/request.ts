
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

    return `persons/search?${params.join("&")}`;
  },

  fetchPersonById: (id: string | number) => `persons/${encPath(id)}`,

  fetchSocialPlatformById: (id: string | number) =>
    `social-platforms/${encPath(id)}`,

  fetchTaxonomies: () => "taxonomies",

  fetchSearch: (
    query: string,
    options?: {
      in?: "all" | "movie" | "tv" | "people";
      sort?: string;
      contentPage?: number;
      contentPageSize?: number;
    },
  ) => {
    const params = [
      `query=${encQuery(query)}`,
      `in=${encQuery(options?.in ?? "all")}`,
      `sort=${encQuery(options?.sort ?? "recent")}`,
    ];

    if (options?.contentPage !== undefined)
      params.push(`contentPage=${options.contentPage}`);
    if (options?.contentPageSize !== undefined)
      params.push(`contentPageSize=${options.contentPageSize}`);

    return `c/search?${params.join("&")}`;
  },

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
