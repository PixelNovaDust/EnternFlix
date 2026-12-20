# API

EnternFlix talks to a single backend identified by `NEXT_PUBLIC_CUSTOM_API_URL`. All requests go through one Axios instance, all endpoints have a typed service wrapper, and most reads are exposed via TanStack Query hooks.

## Layers

```mermaid
flowchart LR
    Comp["Component"]
    Hook["src/hooks/api/*"]
    Svc["src/services/content/*"]
    Req["src/lib/api/request.ts<br/>(URL builders)"]
    Ax["src/lib/api/customAxios.ts"]
    Backend["Backend API"]

    Comp --> Hook --> Svc --> Req --> Ax --> Backend
```

Server components may call services directly (no hook layer).

## Axios Instance

`src/lib/api/customAxios.ts`:

```ts
axios.create({
  baseURL: config.customApi.baseUrl, // NEXT_PUBLIC_CUSTOM_API_URL
  timeout: config.http.timeoutMs, // NEXT_PUBLIC_HTTP_TIMEOUT_MS, default 10000
  headers: { "Content-Type": "application/json" },
});
```

Interceptors (`src/lib/api/axiosInterceptors.ts`):

| Stage    | Behavior                                                           |
| -------- | ------------------------------------------------------------------ |
| Request  | Logs request setup failures via `logger.error`                     |
| Response | 5xx → `logger.error`, 401/403 → `logger.warn`, 429 → `logger.warn` |

There is no built-in retry; retries live at the React Query layer (`src/lib/query/retryPolicy.ts`).

## URL Builders

`src/lib/api/request.ts` exposes path/query encoders to prevent injection of `/`, `?`, `#`, spaces, and other reserved chars:

| Helper        | Purpose                                       |
| ------------- | --------------------------------------------- |
| `encPath(s)`  | `encodeURIComponent` for a path segment       |
| `encQuery(s)` | Query value encoder (substitutes `%20` → `+`) |

All endpoint constructors below run through these.

## Endpoints

Base URL: `NEXT_PUBLIC_CUSTOM_API_URL` (e.g. `http://localhost:8080/api/v1/public`). All entity lookups use the numeric `id` returned by the API; `slug` is display-only.

| Function                                   | Method | Path (relative to base)                                                | Used by                                    |
| ------------------------------------------ | ------ | ---------------------------------------------------------------------- | ------------------------------------------ |
| `fetchBanner(contentType?)`                | GET    | `contents/banner[?contentType=MOVIE\|TV\|SCENE]`                       | `useBanner`, server prefetch               |
| `fetchDiscover(type, content, {page,size,sort}?)` | GET | `contents/discover?type=&page=&size=[&content=][&sort=]`            | `useDiscover`, `useTrending`, `useInfiniteDiscover` |
| `fetchContentById(id)`                     | GET    | `contents/{id}`                                                        | `useTitle` / `fetchTitleData`              |
| `fetchPersons({page,size})`                | GET    | `persons?page=&size=`                                                  | `usePersonsSearch` (empty query)           |
| `fetchPersonsSearch(q, {sort,direction,page,size})` | GET | `persons/search?q=&sort=&direction=&page=&size=`                  | `usePersonsSearch`, `findPersonByName`     |
| `fetchPersonById(id)`                      | GET    | `persons/{id}`                                                         | `usePerson` (cast dialog)                  |
| `fetchSocialPlatformById(id)`              | GET    | `social-platforms/{id}`                                                | `useSocialPlatform`                        |
| `fetchTaxonomies()`                        | GET    | `taxonomies`                                                           | `useTaxonomies` (Browse menu, taxonomy pages) |
| `fetchGlobalSearch(options)`               | GET    | `search?q=&page=&size=&sort=&…`                                        | `useGlobalSearch`                            |
| `fetchPersonsSearch` / `fetchSearchPersons`| GET    | `search/persons?…`                                                       | Pornstars search / `usePersonsSearch`      |
| `fetchSearchContents(options)`             | GET    | `search/contents?…`                                                    | Faceted title browse                        |
| `fetchSearchSuggest(q, options)`           | GET    | `search/suggest?q=&scope=&limit=`                                      | Typeahead (future)                          |
| `fetchPlayback(contentType, id, season?, episode?)` | GET | `c/play/{contentType}/{id}[?season&episode]`                     | `usePlayback` — **no public gateway route yet** |

Refer to `src/lib/api/request.ts` for exact param signatures.

### Banner response (`GET contents/banner`)

Typed as `ApiResponse<BannerResponseData>` — see `src/types/contentApi.ts`. The banner document uses the same shape as `GET contents/{id}`, including **`assets`** for hero preview selection (TRAILER → TEASER → CLIP → PREVIEW → BTS).

```json
{
  "success": true,
  "data": {
    "id": 260020537112,
    "slug": "example-title",
    "title": "Example Title",
    "overview": "Short description for the hero.",
    "backdropPath": "/path/to/backdrop.jpg",
    "contentType": "MOVIE",
    "contentRating": "ADULT_18_PLUS",
    "assets": [
      {
        "type": "CLIP",
        "keys": [
          {
            "title": "Trailer - Official",
            "value": "movies/260020537112/assets/202612121828/master.m3u8"
          }
        ]
      }
    ]
  }
}
```

`assets[].keys[].value` is joined with `NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL` for playback. `keys[].title` is optional metadata; the client maps it to an internal key id for display/debug.

## Response Envelope

```ts
type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type PaginatedResponse<T> = ApiResponse<{
  items: T[];
  cursor?: string;
  hasMore?: boolean;
}>;
```

Errors come back as `ApiErrorEnvelope` with `success: false` and a normalized `error` field. Client code should consume errors via `src/utils/errorHelpers.ts` (`getUserFriendlyErrorMessage`, `isNetworkError`).

## Services

`src/services/content/`:

| Function                                      | Purpose                                                                          |
| --------------------------------------------- | -------------------------------------------------------------------------------- |
| `fetchTitleData(id): Promise<TitleData>`      | Fetch a single title; returns `{ content, mediaType }`. Safe in RSC + client.    |

Services may be called from server components directly. They never own caching; that is the hook's responsibility.

## React Query Hooks

`src/hooks/api/`. Defaults from `QueryProvider`: `staleTime` 15m, `gcTime` 1h, `refetchOnWindowFocus: false`, `refetchOnReconnect: true`.

| Hook                                           | Query Key                                | Service / Endpoint                          | Enabled when             |
| ---------------------------------------------- | ---------------------------------------- | ------------------------------------------- | ------------------------ |
| `useTrending()`                                | `["trending"]`                           | `fetchDiscover("trending","all")`           | always                   |
| `useSearch(query, scope, sort)`                | `["search",query,scope,sort]`            | `fetchSearch(query, …)` (infinite)          | `query.length > 2`       |
| `useBanner(type)`                              | `["banner",type]`                        | `fetchBanner(type)`                         | always                   |
| `useInfiniteDiscover(type, content, en, sort)` | `["discoverInfinite",type,content,sort]` | `fetchDiscover(...)` (infinite, cursor)     | `enabled`                |
| `useTitle(id, enabled?)`                       | `["title",id]`                           | `fetchContentById(id)` via `fetchTitleData` | `!!id && enabled`        |
| `usePerson(id, enabled?)`                      | `["person",id]`                          | `fetchPersonById(id)`                       | `!!id && enabled`        |
| `usePlayback(...)`     | `["playback", …, "manifest"]` (+ optional `"refined"`) | `fetchPlayback` → optional refine | Watch: manifest first, background refine unless skipped |

Single-resource hooks (`useTitle`, `usePerson`) override defaults to `staleTime` 5m / `gcTime` 10m and `retry: 2`. `usePlayback` uses `retry: 1`; refine failures are non-fatal (manifest fallback).

### Playback ladder trust (HLS)

To avoid a second same-origin round trip (`POST /api/media/refine-playback`), the backend should probe variant playlists when building the manifest and set:

| Field | Location | Effect |
| ----- | -------- | ------ |
| `ladderValidated` | `streaming` or top-level | Client skips CDN probes; uses API `masterPlaylist` + `video.qualities` as-is |
| `manifestRevision` | `streaming` or top-level | Appended as `rev=` on `/api/media/hls-master` when a filtered master is required |

Until `ladderValidated` is true, the Next app refines in the background (8s timeout) while playback starts on the API master URL.

## Retry Policy

`src/lib/query/retryPolicy.ts`:

- 4xx (except 408 / 429) → no retry.
- 408 / 429 / 5xx / network / timeout → up to 2 retries with exponential backoff.
- Mutations are not used in the current app.

## Adding a New Endpoint

1. Add a builder in `src/lib/api/request.ts` using `encPath`/`encQuery`.
2. Add a service function in `src/services/content/` (or new subfolder) that uses the builder + `customAxios`.
3. Add a React Query hook in `src/hooks/api/` with a stable query key.
4. Add a return type in `src/types/`.
5. Add a test for the service and the hook (`*.test.ts`).
