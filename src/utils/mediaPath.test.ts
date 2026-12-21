import { describe, expect, it } from "vitest";
import {
  absolutizeMediaReference,
  isAllowedMediaUrl,
  isCanonicalMasterPlaylistPath,
  isSafeRelativeMediaPath,
  normalizePlaybackMediaPath,
  toRelativeMediaPath,
} from "./mediaPath";

const CDN = "https://cdn-dev.emm4bi8s.dev/";

describe("toRelativeMediaPath", () => {
  it("strips the configured CDN origin", () => {
    expect(
      toRelativeMediaPath(
        "https://cdn-dev.emm4bi8s.dev/scenes/277321278688/master.m3u8",
        CDN,
      ),
    ).toBe("scenes/277321278688/master.m3u8");
  });

  it("keeps relative paths", () => {
    expect(toRelativeMediaPath("scenes/1/video/720p/index.m3u8")).toBe(
      "scenes/1/video/720p/index.m3u8",
    );
  });
});

describe("isCanonicalMasterPlaylistPath", () => {
  it("accepts absolute CDN masters", () => {
    expect(
      isCanonicalMasterPlaylistPath(
        "https://cdn-dev.emm4bi8s.dev/scenes/277321278688/master.m3u8",
        CDN,
      ),
    ).toBe(true);
  });

  it("rejects foreign origins when mediaBaseUrl is provided", () => {
    expect(
      isCanonicalMasterPlaylistPath(
        "http://169.254.169.254/latest/meta-data/movies/1/master.m3u8",
        CDN,
      ),
    ).toBe(false);
    expect(
      isCanonicalMasterPlaylistPath(
        "http://127.0.0.1:8080/movies/1/master.m3u8",
        CDN,
      ),
    ).toBe(false);
  });

  it("rejects traversal and encoded separators", () => {
    expect(isCanonicalMasterPlaylistPath("movies/../master.m3u8", CDN)).toBe(false);
    expect(isCanonicalMasterPlaylistPath("movies/%2e%2e/master.m3u8", CDN)).toBe(false);
    expect(isCanonicalMasterPlaylistPath("movies/a%2fb/master.m3u8", CDN)).toBe(false);
    expect(isSafeRelativeMediaPath("movies/../secret")).toBe(false);
    expect(isSafeRelativeMediaPath("scenes/1/video/720p/index.m3u8")).toBe(true);
  });
});

describe("isAllowedMediaUrl", () => {
  const allowed = new Set(["https://cdn-dev.emm4bi8s.dev"]);

  it("allows relative paths and configured origin URLs", () => {
    expect(isAllowedMediaUrl("scenes/1/master.m3u8", allowed)).toBe(true);
    expect(
      isAllowedMediaUrl("https://cdn-dev.emm4bi8s.dev/scenes/1/master.m3u8", allowed),
    ).toBe(true);
  });

  it("rejects foreign origins, credentials, schemes, and traversal", () => {
    expect(
      isAllowedMediaUrl("http://169.254.169.254/latest/meta-data/", allowed),
    ).toBe(false);
    expect(
      isAllowedMediaUrl("https://user:pass@cdn-dev.emm4bi8s.dev/scenes/1/master.m3u8", allowed),
    ).toBe(false);
    expect(isAllowedMediaUrl("file:///etc/passwd", allowed)).toBe(false);
    expect(isAllowedMediaUrl("//evil.example/scenes/1/master.m3u8", allowed)).toBe(false);
    expect(
      isAllowedMediaUrl("https://cdn-dev.emm4bi8s.dev/scenes/../secret", allowed),
    ).toBe(false);
  });
});

describe("absolutizeMediaReference", () => {
  it("prefixes relative playback keys with the CDN base", () => {
    expect(
      absolutizeMediaReference(
        "scenes/294918837648/master.m3u8",
        "scene",
        CDN,
      ),
    ).toBe("https://cdn-dev.emm4bi8s.dev/scenes/294918837648/master.m3u8");
  });

  it("leaves absolute API URLs unchanged", () => {
    const url = `${CDN}scenes/1/master.m3u8`;
    expect(absolutizeMediaReference(url, "scene", CDN)).toBe(url);
  });
});

describe("normalizePlaybackMediaPath", () => {
  it("rewrites folder segment for scope after stripping origin", () => {
    expect(
      normalizePlaybackMediaPath(
        "https://cdn.example/movie/9/master.m3u8",
        "movie",
        "https://cdn.example/",
      ),
    ).toBe("movies/9/master.m3u8");
  });
});