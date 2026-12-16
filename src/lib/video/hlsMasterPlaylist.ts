export interface HlsMasterVariant {
  /** Full #EXT-X-STREAM-INF line (without trailing URI line). */
  streamInfLine: string;
  /** URI from the line immediately after STREAM-INF (may be relative). */
  uri: string;
  resolution?: string;
}

export interface ParsedHlsMaster {
  preamble: string[];
  variants: HlsMasterVariant[];
}

const STREAM_INF = /^#EXT-X-STREAM-INF:/i;

function parseResolution(streamInfLine: string): string | undefined {
  const match = streamInfLine.match(/RESOLUTION=(\d+x\d+)/i);
  return match?.[1];
}

/** Parses a multivariant (master) playlist into headers and video rungs. */
export function parseHlsMasterPlaylist(text: string): ParsedHlsMaster {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const preamble: string[] = [];
  const variants: HlsMasterVariant[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (STREAM_INF.test(line)) {
      let j = i + 1;
      while (j < lines.length && (!lines[j]!.trim() || lines[j]!.startsWith("#"))) {
        j++;
      }
      if (j < lines.length && lines[j]!.trim() && !lines[j]!.startsWith("#")) {
        variants.push({
          streamInfLine: line,
          uri: lines[j]!.trim(),
          resolution: parseResolution(line),
        });
        i = j;
      }
      continue;
    }
    preamble.push(line);
  }

  return { preamble, variants };
}

const HLS_URI_ATTR = /URI="([^"]+)"/gi;

/** Makes `#EXT-X-MEDIA` / similar tag URIs absolute for same-origin master hosting. */
export function absolutizeHlsLineUris(
  line: string,
  absoluteUriFor: (uri: string) => string,
): string {
  return line.replace(HLS_URI_ATTR, (_match, uri: string) => {
    if (uri.startsWith("http://") || uri.startsWith("https://")) {
      return `URI="${uri}"`;
    }
    return `URI="${absoluteUriFor(uri)}"`;
  });
}

export function resolvePlaylistUri(masterAbsoluteUrl: string, relativeOrAbsoluteUri: string): string {
  if (
    relativeOrAbsoluteUri.startsWith("http://") ||
    relativeOrAbsoluteUri.startsWith("https://")
  ) {
    return relativeOrAbsoluteUri;
  }
  return new URL(relativeOrAbsoluteUri, masterAbsoluteUrl).toString();
}

export function masterDirectoryFromPath(masterRelativePath: string): string {
  const normalized = masterRelativePath.replace(/^\//, "");
  const idx = normalized.lastIndexOf("/");
  if (idx <= 0) return "";
  return normalized.slice(0, idx + 1);
}

export function joinMediaPath(dir: string, playlistPath: string): string {
  const clean = playlistPath.replace(/^\//, "");
  if (!dir) return clean;
  const base = dir.endsWith("/") ? dir : `${dir}/`;
  return `${base}${clean}`.replace(/\/{2,}/g, "/");
}

/**
 * Builds a master playlist containing only the given variants.
 * URIs are absolute CDN URLs so the playlist can be served from a blob or API route.
 */
export function buildFilteredHlsMaster(
  parsed: ParsedHlsMaster,
  keptVariants: HlsMasterVariant[],
  absoluteUriFor: (relativeUri: string) => string,
): string {
  const out: string[] = [];
  const hasExtM3u = parsed.preamble.some((line) => line.startsWith("#EXTM3U"));
  if (!hasExtM3u) {
    out.push("#EXTM3U");
  }
  for (const line of parsed.preamble) {
    if (line.startsWith("#EXTM3U")) {
      out.push(line);
      continue;
    }
    out.push(absolutizeHlsLineUris(line, absoluteUriFor));
  }
  for (const variant of keptVariants) {
    out.push(variant.streamInfLine);
    out.push(absoluteUriFor(variant.uri));
  }
  return `${out.filter((line, index, arr) => line !== "" || index < arr.length - 1).join("\n")}\n`;
}