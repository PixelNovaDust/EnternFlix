import { describe, expect, it } from "vitest";
import {
  absolutizeMediaReference,
  isCanonicalMasterPlaylistPath,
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
      ),
    ).toBe(true);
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