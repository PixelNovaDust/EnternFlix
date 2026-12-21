#!/usr/bin/env node
/* eslint-disable no-console -- CLI script, console is its output */
/**
 * Replaces the build-time placeholders baked into the standalone Next.js output
 * with the values of the container environment. See docker/entrypoint.sh.
 *
 * Every NEXT_PUBLIC_* variable the app reads is listed in `VARS`. Placeholders
 * must match the builder stage of the Dockerfile.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const URL_PLACEHOLDERS = {
  NEXT_PUBLIC_CUSTOM_API_URL: "https://bi8s-placeholder-api.local/v1/",
  NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL: "https://bi8s-placeholder-cdn.local/",
  NEXT_PUBLIC_SITE_URL: "https://bi8s-placeholder-site.local",
};

export const IMAGE_HOSTS_PLACEHOLDER = "bi8s-placeholder-images.local";

/** name -> [placeholder, fallback used when the variable is not set] */
const TEXT_PLACEHOLDERS = {
  NEXT_PUBLIC_APP_VERSION: ["__NEXT_PUBLIC_APP_VERSION__", ""],
  NEXT_PUBLIC_LOG_LEVEL: ["__NEXT_PUBLIC_LOG_LEVEL__", ""],
  NEXT_PUBLIC_HTTP_TIMEOUT_MS: ["__NEXT_PUBLIC_HTTP_TIMEOUT_MS__", "10000"],
  NEXT_PUBLIC_REFINE_HLS_LADDER: ["__NEXT_PUBLIC_REFINE_HLS_LADDER__", "true"],
  NEXT_PUBLIC_PROXY_CDN_MEDIA: ["__NEXT_PUBLIC_PROXY_CDN_MEDIA__", "false"],
  NEXT_PUBLIC_IMAGE_REMOTE_HOST_WILDCARD: [
    "__NEXT_PUBLIC_IMAGE_REMOTE_HOST_WILDCARD__",
    "",
  ],
  NEXT_PUBLIC_CSP_EXTRA_ORIGINS: ["__NEXT_PUBLIC_CSP_EXTRA_ORIGINS__", ""],
};

const REQUIRED = Object.keys(URL_PLACEHOLDERS);

/** Escape a value for use inside a JS/JSON string literal. */
const esc = (value) => JSON.stringify(String(value)).slice(1, -1);

const replaceAll = (text, search, replacement) =>
  text.split(search).join(replacement);

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** `{"protocol":..,"hostname":"<host>",..}` objects (next/image remotePatterns). */
const patternObject = (host) =>
  new RegExp(
    `\\{[^{}]*"hostname":\\s*\\\\?"${escapeRegExp(host)}\\\\?"[^{}]*\\}`,
    "g",
  );

const toPattern = ({ protocol, hostname, port }) =>
  `{"protocol":"${esc(protocol)}","hostname":"${esc(hostname)}"${
    port ? `,"port":"${esc(port)}"` : ""
  },"pathname":"/**"}`;

function parseHostEntry(entry) {
  const hasProtocol = entry.includes("://");
  const url = new URL(hasProtocol ? entry : `https://${entry}`);
  return {
    hasProtocol,
    protocol: url.protocol.replace(":", ""),
    hostname: url.hostname,
    port: url.port,
    origin: url.origin,
  };
}

/** Mirrors next.config.js `addHostEntry` for CSP origin lists. */
function expandImageHostOrigins(rawEntries) {
  const origins = [];
  for (const raw of rawEntries) {
    const e = parseHostEntry(raw);
    const host = e.port ? `${e.hostname}:${e.port}` : e.hostname;
    if (e.hasProtocol) {
      origins.push(`${e.protocol}://${host}`);
    } else {
      origins.push(`https://${host}`);
      origins.push(`http://${host}`);
    }
  }
  return [...new Set(origins)];
}

function validateHttpUrl(raw, label) {
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`[runtime-env] ${label} is not a valid URL: ${raw}`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(
      `[runtime-env] ${label} must use http:// or https://: ${raw}`,
    );
  }
  if (parsed.username || parsed.password) {
    throw new Error(`[runtime-env] ${label} must not contain credentials`);
  }
  return parsed;
}

/** Applies the runtime environment to one file's text. Pure, for testing. */
export function applyRuntimeEnv(text, env) {
  let out = text;

  for (const [name, placeholder] of Object.entries(URL_PLACEHOLDERS)) {
    const value = env[name];
    if (!value) continue;
    const placeholderUrl = new URL(placeholder);
    const runtime = new URL(value);

    out = out.replace(patternObject(placeholderUrl.hostname), () =>
      toPattern({
        protocol: runtime.protocol.replace(":", ""),
        hostname: runtime.hostname,
        port: runtime.port,
      }),
    );
    out = replaceAll(out, placeholder, esc(value));
    out = replaceAll(out, placeholderUrl.origin, esc(runtime.origin));
    out = replaceAll(out, placeholderUrl.hostname, esc(runtime.host));
  }

  const hostsValue = env.NEXT_PUBLIC_IMAGE_HOSTS;
  if (hostsValue) {
    const rawEntries = hostsValue
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const entries = rawEntries.map(parseHostEntry);
    if (entries.length > 0) {
      const uniquePatterns = [];
      const seenPatterns = new Set();
      for (const entry of entries) {
        const pattern = toPattern(entry);
        if (!seenPatterns.has(pattern)) {
          seenPatterns.add(pattern);
          uniquePatterns.push(pattern);
        }
      }
      const cspOrigins = expandImageHostOrigins(rawEntries).join(" ");
      let replacedFirstPattern = false;
      out = out.replace(patternObject(IMAGE_HOSTS_PLACEHOLDER), () => {
        if (replacedFirstPattern) return "";
        replacedFirstPattern = true;
        return uniquePatterns.join(",");
      });
      // Clean up any empty slot left if two placeholder objects existed (including pretty-printed JSON).
      out = out
        .replace(/,(\s*),+/g, ",$1")
        .replace(/\[(\s*),+/g, "[$1")
        .replace(/,(\s*)\]/g, "$1]");
      out = replaceAll(
        out,
        `https://${IMAGE_HOSTS_PLACEHOLDER} http://${IMAGE_HOSTS_PLACEHOLDER}`,
        cspOrigins,
      );
      out = replaceAll(
        out,
        `http://${IMAGE_HOSTS_PLACEHOLDER} https://${IMAGE_HOSTS_PLACEHOLDER}`,
        cspOrigins,
      );
      out = replaceAll(
        out,
        `https://${IMAGE_HOSTS_PLACEHOLDER}`,
        cspOrigins,
      );
      out = replaceAll(
        out,
        `http://${IMAGE_HOSTS_PLACEHOLDER}`,
        cspOrigins,
      );
      // Match both real Next.js output (`extraHosts:`) and legacy/fixture (`hosts:`).
      out = replaceAll(
        out,
        `extraHosts:"${IMAGE_HOSTS_PLACEHOLDER}"`,
        `extraHosts:"${esc(hostsValue)}"`,
      );
      out = replaceAll(
        out,
        `hosts:"${IMAGE_HOSTS_PLACEHOLDER}"`,
        `hosts:"${esc(hostsValue)}"`,
      );
    }
  }

  for (const [name, [placeholder, fallback]] of Object.entries(
    TEXT_PLACEHOLDERS,
  )) {
    out = replaceAll(out, placeholder, esc(env[name] || fallback));
  }

  return out;
}

const MARKERS = ["bi8s-placeholder-", "__NEXT_PUBLIC_"].map((m) =>
  Buffer.from(m),
);
const MAX_FILE_BYTES = 50 * 1024 * 1024;

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "cache") yield* walk(full);
    } else if (entry.isFile()) {
      yield full;
    }
  }
}

function main() {
  const appDir = process.env.APP_DIR || "/app";
  const env = process.env;

  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length > 0) {
    console.error(
      `[runtime-env] Missing required environment variable(s): ${missing.join(", ")}`,
    );
    process.exit(1);
  }
  for (const name of REQUIRED) {
    try {
      validateHttpUrl(env[name], name);
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  }

  if (env.NEXT_PUBLIC_IMAGE_HOSTS) {
    const rawEntries = env.NEXT_PUBLIC_IMAGE_HOSTS.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const entry of rawEntries) {
      try {
        if (entry.includes("://")) {
          validateHttpUrl(entry, "NEXT_PUBLIC_IMAGE_HOSTS");
        } else {
          validateHttpUrl(`https://${entry}`, "NEXT_PUBLIC_IMAGE_HOSTS");
        }
      } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
      }
    }
  }

  const files = [join(appDir, "server.js"), ...walk(join(appDir, ".next"))];
  let changed = 0;

  for (const file of files) {
    let size;
    try {
      size = statSync(file).size;
    } catch {
      continue;
    }
    if (size > MAX_FILE_BYTES) continue;

    const buffer = readFileSync(file);
    if (!MARKERS.some((marker) => buffer.includes(marker))) continue;

    const original = buffer.toString("utf8");
    const updated = applyRuntimeEnv(original, env);
    if (updated !== original) {
      writeFileSync(file, updated);
      changed += 1;
    }
  }

  console.log(
    `[runtime-env] applied runtime environment to ${changed} file(s)`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
