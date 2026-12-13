import { describe, expect, it } from "vitest";
import { preferredHlsStartLevelIndex } from "./playbackQualityLevel";

describe("preferredHlsStartLevelIndex", () => {
  it("returns index for default quality name", () => {
    expect(
      preferredHlsStartLevelIndex(
        [
          { name: "480p", resolution: "854x480", playlist: "a" },
          { name: "720p", resolution: "1280x720", playlist: "b" },
        ],
        "720p",
      ),
    ).toBe(1);
  });

  it("returns undefined when unknown", () => {
    expect(preferredHlsStartLevelIndex([], "720p")).toBeUndefined();
  });
});