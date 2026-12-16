# syntax=docker/dockerfile:1.7
ARG NODE_IMAGE=node:20-alpine

FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS builder
WORKDIR /app
ENV NEXT_PUBLIC_CUSTOM_API_URL=https://bi8s-placeholder-api.local/v1/ \
    NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL=https://bi8s-placeholder-cdn.local/ \
    NEXT_PUBLIC_SITE_URL=https://bi8s-placeholder-site.local \
    NEXT_PUBLIC_IMAGE_HOSTS=bi8s-placeholder-images.local \
    NEXT_PUBLIC_APP_VERSION=__NEXT_PUBLIC_APP_VERSION__ \
    NEXT_PUBLIC_LOG_LEVEL=__NEXT_PUBLIC_LOG_LEVEL__ \
    NEXT_PUBLIC_HTTP_TIMEOUT_MS=__NEXT_PUBLIC_HTTP_TIMEOUT_MS__ \
    NEXT_PUBLIC_REFINE_HLS_LADDER=__NEXT_PUBLIC_REFINE_HLS_LADDER__ \
    NEXT_PUBLIC_PROXY_CDN_MEDIA=__NEXT_PUBLIC_PROXY_CDN_MEDIA__ \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM ${NODE_IMAGE} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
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