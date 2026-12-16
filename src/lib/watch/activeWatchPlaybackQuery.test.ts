import { describe, expect, it } from "vitest";
import {
  activeWatchPlaybackFromSearchParams,
  playbackQueryMatchesWatchTarget,
} from "./activeWatchPlaybackQuery";

describe("activeWatchPlaybackFromSearchParams", () => {
  it("parses watch URL params", () => {
    const params = new URLSearchParams("id=42&type=MOVIE&season=1&episode=2");
    expect(activeWatchPlaybackFromSearchParams(params)).toEqual({
      contentType: "movie",
      contentId: "42",
      seasonId: "1",
      episodeId: "2",
    });
  });

  it("returns null when id or type is missing", () => {
    expect(
      activeWatchPlaybackFromSearchParams(new URLSearchParams("id=1")),
    ).toBeNull();
  });
});

describe("playbackQueryMatchesWatchTarget", () => {
  const target = {
    contentType: "movie",
    contentId: "99",
    seasonId: null,
    episodeId: null,
  };

  it("matches manifest and refined keys for the same title", () => {
    const base = ["playback", "movie", "99", null, null] as const;
    expect(playbackQueryMatchesWatchTarget([...base, "manifest"], target)).toBe(
      true,
    );
    expect(playbackQueryMatchesWatchTarget([...base, "refined"], target)).toBe(
      true,
    );
    expect(playbackQueryMatchesWatchTarget(["playback", "movie", "100", null, null, "manifest"], target)).toBe(
      false,
    );
  });
});