# Configuration

All runtime config flows through `src/lib/env/env.ts`. The browser only sees variables prefixed `NEXT_PUBLIC_`. Required variables fail fast on the server and warn in the browser at import time.

## Environment Files

| File             | Used by                          | Committed |
| ---------------- | -------------------------------- | --------- |
| `.env.example`   | Documentation of all variables   | Yes       |
| `.env.local`     | Local dev (Next.js auto-loads)   | No        |
| `.env`           | `docker-compose` builds and runs | No        |
| Platform secrets | Production (Vercel, ECS, etc.)   | n/a       |

Never put secrets behind `NEXT_PUBLIC_`.

## Variables

| Variable                            | Required | Type    | Default                         | Used By                                                   |
| ----------------------------------- | -------- | ------- | ------------------------------- | --------------------------------------------------------- |
| `NODE_ENV`                          | No       | enum    | `development`                   | `config.appEnv`, `isProd`/`isDev`/`isTest` flags          |
| `PORT`                              | No       | number  | `3000`                          | Standalone server bind                                    |
| `HOSTNAME`                          | No       | string  | `0.0.0.0`                       | Standalone server bind (use `0.0.0.0` in containers)      |
| `NEXT_PUBLIC_CUSTOM_API_URL`        | **Yes**  | URL     | —                               | `customAxios.baseURL`, `next.config.js` CSP / image hosts |
| `NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL` | **Yes**  | URL     | —                               | `next/image` remote patterns, `RemoteImage`               |
| `NEXT_PUBLIC_SITE_URL`              | No       | URL     | `https://enternflix.vercel.app` | `siteConfig.url`, metadata canonical, sitemap, robots     |
| `NEXT_PUBLIC_HTTP_TIMEOUT_MS`       | No       | int ms  | `10000`                         | `customAxios.timeout`                                     |
| `NEXT_PUBLIC_LOG_LEVEL`             | No       | enum    | `debug` (dev) / `error` (prod)  | `config.logLevel` → `logger.ts`                           |
| `NEXT_PUBLIC_APP_VERSION`           | No       | string  | `""`                            | Footer version label (`config.app.version`)               |
| `NEXT_PUBLIC_REFINE_HLS_LADDER`     | No       | boolean | `true`                          | Client HLS ladder refine (`usePlayback.ts`; set `false` to skip) |
| `NEXT_PUBLIC_PROXY_CDN_MEDIA`       | No       | boolean | `false`                         | Route media via `/cdn` rewrite (`videoHelpers.ts`)        |
| `NEXT_PUBLIC_IMAGE_HOSTS`           | No       | csv     | `[]`                            | `next.config.js` adds extra `next/image` remote patterns  |
| `NEXT_PUBLIC_IMAGE_REMOTE_HOST_WILDCARD` | No  | string  | —                               | e.g. `**.emm4bi8s.dev` for `images.remotePatterns`      |
| `NEXT_PUBLIC_CSP_EXTRA_ORIGINS`     | No       | csv     | `[]`                            | Extra CSP `connect-src` / `img-src` / `media-src` origins |
| `NEXT_TELEMETRY_DISABLED`           | No       | `0/1`   | unset                           | Disables Next telemetry (Dockerfile sets `1`)             |
| `ANALYZE`                           | No       | boolean | unset                           | `npm run analyze` enables `@next/bundle-analyzer`         |

## Validation Helpers

`src/lib/env/env.ts`:

| Helper                  | Behavior                                                                      |
| ----------------------- | ----------------------------------------------------------------------------- |
| `requireValue(name, v)` | Throws on the server when `v` is empty; logs a warning in the browser.        |
| `withDefault(v, fb)`    | Returns `fb` if `v` is empty.                                                 |
| `parseInteger(v, fb)`   | Parses positive integer; returns fallback for invalid values.                 |
| `parseList(v)`          | Splits on `,`, trims, drops empties.                                          |

The exported `config` object groups env values into namespaces (`config.customApi`, `config.http`, `config.app`, `config.images`). Site URL for SEO lives in `src/config/site.ts` (`NEXT_PUBLIC_SITE_URL`). `images.qualities` for `next/image` are derived from `REQUIRED_IMAGE_QUALITIES` in `next.config.env.js` (must cover every `IMAGE_QUALITY` constant).

## Image Hosts

`next.config.js` builds the `images.remotePatterns` array from env (via `loadEnvConfig` + `next.config.env.js`):

1. `NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL` (host + protocol)
2. `NEXT_PUBLIC_CUSTOM_API_URL` (so backend-served thumbnails work)
3. Each entry in `NEXT_PUBLIC_IMAGE_HOSTS` (bare hostname → `https`/`http`, full URL → its protocol)
4. Optional `NEXT_PUBLIC_IMAGE_REMOTE_HOST_WILDCARD` (e.g. `**.emm4bi8s.dev`)

`NEXT_PUBLIC_CSP_EXTRA_ORIGINS` adds the same hosts to the Content-Security-Policy header. Restart the dev server (or rebuild Docker) after changing these values.

## CSP

The Content-Security-Policy header is also derived from these origins. See [SECURITY.md](SECURITY.md).

## Local Setup

```bash
cp .env.example .env.local
# Edit at minimum:
#   NEXT_PUBLIC_CUSTOM_API_URL
#   NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL
npm run dev
```

If a required variable is missing, the server throws on first import of `src/lib/env/env.ts`. The browser logs a warning instead so client renders do not crash on partial misconfiguration during a hot reload.

## Docker

Compose passes the env file (`.env.dev` for `docker-compose.dev.yml`, `.env.bi8s` or `$ENV_FILE` for `docker-compose.yml`) to the container, and `docker/entrypoint.sh` applies the `NEXT_PUBLIC_*` values at startup. Edit the env file and run `docker compose up -d` to apply changes; no rebuild. See [DEPLOYMENT.md](DEPLOYMENT.md#docker).

## Reading Config in Code

```ts
import { config, isProd } from "@/lib/env/env";

const url = config.customApi.baseUrl;
if (isProd) {
  /* ... */
}
```

Do not access `process.env` outside `src/lib/env/env.ts` and `next.config.js`.
