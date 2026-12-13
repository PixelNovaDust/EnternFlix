# syntax=docker/dockerfile:1.7

# Pin a digest for reproducible multi-arch builds.
ARG NODE_IMAGE=node:20-alpine

FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS builder
WORKDIR /app
# ---------------------------------------------------------------------------
# The image is built with fixed placeholders. docker/entrypoint.sh swaps them
# for the container's environment variables at startup, so the same image runs
# in every environment. Keep these in sync with docker/inject-runtime-env.mjs.
# The URL placeholders are valid URLs so next.config.js can parse them.
# ---------------------------------------------------------------------------
ENV NEXT_PUBLIC_CUSTOM_API_URL=https://bi8s-placeholder-api.local/v1/ \
    NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL=https://bi8s-placeholder-cdn.local/ \
    NEXT_PUBLIC_SITE_URL=https://bi8s-placeholder-site.local \
    NEXT_PUBLIC_IMAGE_HOSTS=bi8s-placeholder-images.local \
    NEXT_PUBLIC_APP_VERSION=__NEXT_PUBLIC_APP_VERSION__ \
    NEXT_PUBLIC_APP_ENV=__NEXT_PUBLIC_APP_ENV__ \
    NEXT_PUBLIC_LOG_LEVEL=__NEXT_PUBLIC_LOG_LEVEL__ \
    NEXT_PUBLIC_HTTP_TIMEOUT_MS=__NEXT_PUBLIC_HTTP_TIMEOUT_MS__ \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM ${NODE_IMAGE} AS runner
WORKDIR /app
# Default identity of this image. Both can still be overridden at runtime via
# NEXT_PUBLIC_APP_VERSION / NEXT_PUBLIC_APP_ENV.
ARG APP_VERSION=
ARG APP_ENV=
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_APP_VERSION=$APP_VERSION \
    NEXT_PUBLIC_APP_ENV=$APP_ENV \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --chmod=755 docker/entrypoint.sh /docker/entrypoint.sh
COPY --chmod=644 docker/inject-runtime-env.mjs /docker/inject-runtime-env.mjs
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD wget --quiet --tries=1 --spider "http://127.0.0.1:${PORT}/" || exit 1
ENTRYPOINT ["/docker/entrypoint.sh"]
