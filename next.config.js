const path = require("path");
const { loadEnvConfig } = require("@next/env");

// next.config.js is evaluated before application modules. Load the same
// .env files here so CSP and image rules use the application's API origins.
// Restart Next after changing env values so generated headers are refreshed.
loadEnvConfig(__dirname, process.env.NODE_ENV !== "production");

const { readNextConfigEnv } = require("./next.config.env.js");
const nextEnv = readNextConfigEnv();

const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

function hostFromUrl(url) {
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

function protoFromUrl(url) {
  if (!url) return "https";
  try {
    return new URL(url).protocol.replace(":", "");
  } catch {
    return "https";
  }
}

function originFromUrl(url) {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

function addHostEntry(origins, entry) {
  if (!entry) return;
  if (entry.includes("://")) {
    const o = originFromUrl(entry);
    if (o) origins.add(o);
    return;
  }
  // Hostname only — allow both schemes (API is often http:// in local dev).
  origins.add(`https://${entry}`);
  origins.add(`http://${entry}`);
}

function collectAllowedOrigins() {
  const origins = new Set();
  addHostEntry(origins, nextEnv.apiUrl);
  addHostEntry(origins, nextEnv.imageBaseUrl);
  addHostEntry(origins, nextEnv.siteUrl);

  for (const entry of nextEnv.imageHosts) {
    addHostEntry(origins, entry);
  }
  return Array.from(origins);
}

function originSourceList(origins) {
  return [...new Set([...origins, ...nextEnv.cspExtraOrigins])].join(" ");
}

function buildRemotePatterns() {
  const patterns = [];
  const seen = new Set();
  const hosts = new Set();

  const push = (proto, host) => {
    if (!host) return;
    const key = `${proto}://${host}`;
    if (seen.has(key)) return;
    seen.add(key);
    hosts.add(host);
    patterns.push({ protocol: proto, hostname: host, pathname: "/**" });
  };

  push(
    protoFromUrl(nextEnv.imageBaseUrl),
    hostFromUrl(nextEnv.imageBaseUrl),
  );
  push(protoFromUrl(nextEnv.apiUrl), hostFromUrl(nextEnv.apiUrl));

  for (const entry of nextEnv.imageHosts) {
    if (entry.includes("://")) {
      push(protoFromUrl(entry), hostFromUrl(entry));
    } else {
      push("https", entry);
      push("http", entry);
    }
  }

  if (nextEnv.imageRemoteHostWildcard) {
    for (const proto of ["https", "http"]) {
      const wildcardKey = `${proto}://${nextEnv.imageRemoteHostWildcard}`;
      if (seen.has(wildcardKey)) continue;
      seen.add(wildcardKey);
      patterns.push({
        protocol: proto,
        hostname: nextEnv.imageRemoteHostWildcard,
        pathname: "/**",
      });
    }
  }

  return patterns;
}

function usesPlainHttpOrigin() {
  return [nextEnv.apiUrl, nextEnv.siteUrl].some(
    (url) => url && protoFromUrl(url) === "http",
  );
}

function buildContentSecurityPolicy() {
  const isDev = process.env.NODE_ENV !== "production";
  const allowed = collectAllowedOrigins();
  const allowedList = originSourceList(allowed);
  // Next.js App Router injects inline runtime scripts; without a nonce middleware
  // we must allow 'unsafe-inline' for scripts. Dev additionally needs 'unsafe-eval'
  // for HMR / React Refresh.
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    isDev ? "'unsafe-eval'" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const directives = {
    "default-src": "'self'",
    "base-uri": "'self'",
    "object-src": "'none'",
    "frame-ancestors": "'none'",
    "form-action": "'self'",
    "script-src": scriptSrc,
    "style-src": "'self' 'unsafe-inline'",
    "img-src": `'self' data: blob: ${allowedList}`.trim(),
    "media-src": `'self' blob: ${allowedList}`.trim(),
    "connect-src": `'self' ${allowedList} ${isDev ? "ws: wss:" : ""}`.trim(),
    "font-src": "'self' data:",
    "worker-src": "'self' blob:",
    "manifest-src": "'self'",
  };

  if (!isDev && !usesPlainHttpOrigin()) {
    directives["upgrade-insecure-requests"] = "";
  }

  return Object.entries(directives)
    .filter(([, v]) => v !== null && v !== undefined)
    .map(([k, v]) => (typeof v === "string" && v.length > 0 ? `${k} ${v}` : k))
    .join("; ");
}

/** @type {import('next').NextConfig} */
const imageRemotePatterns = buildRemotePatterns();

function buildCdnRewrite() {
  if (process.env.NEXT_PUBLIC_PROXY_CDN_MEDIA !== "true") return [];
  const cdnOrigin = originFromUrl(nextEnv.imageBaseUrl);
  if (!cdnOrigin) return [];
  return [
    {
      source: "/cdn/:path*",
      destination: `${cdnOrigin}/:path*`,
    },
  ];
}

const nextConfig = {
  output: "standalone",
  turbopack: {
    root: path.resolve(__dirname),
  },
  async rewrites() {
    return buildCdnRewrite();
  },
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    remotePatterns: imageRemotePatterns,
    // Local macOS/ISP networking can resolve public S3 hosts via NAT64
    // addresses (for example 64:ff9b::/96), which Next may flag as private.
    // Keep this enabled only in development to avoid broadening prod trust.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    /** Must include every `quality` in `IMAGE_QUALITY` (see `REQUIRED_IMAGE_QUALITIES` in next.config.env.js). */
    qualities: nextEnv.imageQualities,
    minimumCacheTTL: 60 * 60 * 24,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  async headers() {
    const csp = buildContentSecurityPolicy();
    const isProd = process.env.NODE_ENV === "production";
    const securityHeaders = [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-DNS-Prefetch-Control", value: "on" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
      },
    ];
    if (isProd && !usesPlainHttpOrigin()) {
      securityHeaders.push({
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      });
    }
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);
