import { describe, expect, it } from "vitest";
import {
  playbackScopeToMediaPathFolder,
  rewriteMediaPathToScope,
  sbpTypeToMediaPathFolder,
  sbpTypeToPlaybackScope,
} from "./contentTypes";

describe("content type media path mapping", () => {
  it("maps SBP types to CDN folders", () => {
    expect(sbpTypeToMediaPathFolder("MOVIE")).toBe("movies");
    expect(sbpTypeToMediaPathFolder("EPISODE")).toBe("tv");
    expect(sbpTypeToMediaPathFolder("SCENE")).toBe("scenes");
  });

  it("maps playback scope to CDN folders", () => {
    expect(playbackScopeToMediaPathFolder("movie")).toBe("movies");
    expect(playbackScopeToMediaPathFolder("tv")).toBe("tv");
    expect(playbackScopeToMediaPathFolder("scene")).toBe("scenes");
  });

  it("maps SBP types to playback scope", () => {
    expect(sbpTypeToPlaybackScope("MOVIE")).toBe("movie");
    expect(sbpTypeToPlaybackScope("EPISODE")).toBe("tv");
    expect(sbpTypeToPlaybackScope("SCENE")).toBe("scene");
  });

  it("rewrites legacy singular folder prefixes", () => {
    expect(rewriteMediaPathToScope("movie/abc/master.m3u8", "movie")).toBe(
      "movies/abc/master.m3u8",
    );
    expect(rewriteMediaPathToScope("scene/abc/master.m3u8", "scene")).toBe(
      "scenes/abc/master.m3u8",
    );
    expect(rewriteMediaPathToScope("movies/abc/master.m3u8", "movie")).toBe(
      "movies/abc/master.m3u8",
    );
  });
});