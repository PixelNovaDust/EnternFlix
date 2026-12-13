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
- **React Query**: second browse rows load client-side after SSR (banner + first discover row only).

## Implemented patterns

| Area | Approach |
|------|----------|
| Previews (banner, cards, dialog) | `PreviewVideo` → progressive MP4 without `hls.js`; HLS loads `hls.js` via dynamic `import()` |
| Hero banner | Backdrop first; preview URL after `requestIdleCallback` / timeout (`useDeferredPreviewStart`) |
| Watch | `WatchPageContent` + `HLSVideoPlayer` loaded via `next/dynamic` only on `/watch` |
| Card hover | `useCardPreviewHover` — preview URL/video mount only while the card is hovered (md+) |
| Navigation | `AppLink` sets `prefetch={false}` on heavy routes (`routing.ts`) |
| Images | `IMAGE_QUALITY` constants; `next/image` `minimumCacheTTL` 24h for CDN art |
| SSR | `prefetchContentPage` — banner + **one** recent discover row; latest row on client |

## Tuning

- Media URLs use **`NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL`** directly (not `/cdn/*` unless you opt in).
- `NEXT_PUBLIC_PROXY_CDN_MEDIA=true` — only if you intentionally want the Next `/cdn` rewrite.
- Poster `sizes` on cards — keep aligned with CSS (~150–200px row cards) to avoid oversized transforms.