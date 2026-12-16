# Performance

How we measure and tune EnternFlix load time, bundle size, and playback.

## Measure

### Bundle analysis

```bash
npm run analyze
# or: npm run perf:analyze
```

Runs `next build --webpack` with `@next/bundle-analyzer` (Turbopack builds skip the report). Confirm `hls.js` is only in **async** chunks (`HLSVideoPlayer`, HLS preview), not the main `/browse` bundle.

### Lighthouse (mobile)

1. Run production build locally: `npm run build && npm run start`
2. Chrome DevTools → **Lighthouse** → Mobile → **Performance**
3. Test:
   - `/browse` (list view, hero banner)
   - `/watch?id=…&type=scene` (playback)

Record **LCP**, **TBT**, and **JS bytes**. Compare before/after changes on the same machine.

### Runtime

- **Network**: disable cache, throttle “Fast 3G” for subjective checks.
- **React Query**: browse SSR prefetches **banner + first discover rows** (`recent` / `latest`) via `createBrowseServerQueryClient`; pornstars SSR-prefetches page 1 of the performers list. Taxonomy routes SSR-prefetch the taxonomies index.

## Implemented patterns

| Area | Approach |
|------|----------|
| Previews (banner, cards, dialog) | `PreviewVideo` → progressive MP4 without `hls.js`; HLS loads `hls.js` via dynamic `import()` |
| Hero banner | Preview starts with banner load; `hls.js` preloaded on idle; play after first buffered fragment |
| Watch | `WatchPageContent` + `HLSVideoPlayer` loaded via `next/dynamic` only on `/watch` |
| Card hover | `useCardPreviewHover` — preview URL/video mount only while the card is hovered (md+) |
| Navigation | `AppLink` disables Next.js prefetch on `/browse`, `/watch`, taxonomy pages (`routing.ts`) |
| Dialogs | `next/dynamic` for `DialogRenderer`, Explore/Cast/Title chunks; stack mounts top + closing layer only; Explore `MovieGrid` deferred one frame |
| Browse bundles | `utils/dynamicImports.tsx` uses `next/dynamic` for Banner, Home, MovieList, card hover overlay, etc. |
| Watch title | SSR passes `initialPlaybackInfo` — no duplicate `useTitle` when overlay info is already known |
| Images | `RemoteImage` uses `next/image` resize/WebP when host matches `remotePatterns` (`isNextImageOptimizable`); one hero `fetchPriority="high"`; `BannerHeroSkeleton` while loading |
| SSR | `prefetchContentPage` (banner + discover rows by default); `prefetchPersonsBrowseList` on `/browse/pornstars`; `prefetchTaxonomies` on taxonomy pages |
| API errors | `CriticalApiErrorGate` listens only to critical query cache events (banner/discover/playback); skips search, title, infinite discover |
| HLS ladder | Before play, `refinePlaybackLadder` probes variant playlists; partial CDN ladders use `/api/media/hls-master` or a single-variant URL |
| Watch ABR | hls.js `startLevel: -1` + bandwidth test; API `defaultQuality` caps max rung only (`autoLevelCapping`), not initial load |
| Watch quality | Control bar **Auto** / manual rung from `video.qualities[]` → `hls.currentLevel` |
| Playback metrics | `logger.info('[playback]', { event, … })` — TTFF, refine duration, `level_switched`, rebuffer |

## HLS ladder refinement

Watch HLS refine (`POST /api/media/refine-playback`, server-side probes — no browser ORB):

1. **Fast path:** If API `video.qualities[]` are all reachable → use API **CDN master URL** directly (no `hls-master` hop, no master download).
2. Else fetch `master.m3u8`, probe rungs (cached 60s per URL, 4s timeout).
3. Partial ladder → `GET /api/media/hls-master?path=…` (second request uses probe cache).
4. Title dialog quality badge uses `usePlayback(..., { refineLadder: false })` so it does not compete with watch.

Disable refine with `NEXT_PUBLIC_REFINE_HLS_LADDER=false`.

### Backend: skip client refine (recommended)

When the playback API validates CDN ladders at publish time, set:

- `streaming.ladderValidated: true` (or top-level `ladderValidated: true`)
- optional `manifestRevision` / `streaming.manifestRevision` when the transcode changes

The watch app **skips** `POST /api/media/refine-playback` and plays the API master immediately. Client refine timeout is **8s**; failures fall back to the manifest (non-fatal). Ladder logic lives in `src/lib/video/ladderRefineService.ts` (shared by refine + `hls-master`). CDN should send short `Cache-Control` on `*.m3u8` at the edge (ops — not controlled by this app).

## Tuning

- Media URLs use **`NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL`** directly (not `/cdn/*` unless you opt in).
- `NEXT_PUBLIC_PROXY_CDN_MEDIA=true` — only if you intentionally want the Next `/cdn` rewrite.
- Poster `sizes` on cards — keep aligned with CSS (~150–200px row cards) to avoid oversized transforms.