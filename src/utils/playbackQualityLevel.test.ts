import { describe, expect, it } from "vitest";
import {
  manifestLevelCapIndex,
  matchQualityNameToLevelIndex,
  parseQualityNameToHeight,
} from "./playbackQualityLevel";

describe("matchQualityNameToLevelIndex", () => {
  it("matches level by quality name height", () => {
    const levels = [{ height: 480 }, { height: 720 }, { height: 1080 }];
    expect(matchQualityNameToLevelIndex(levels, "720p")).toBe(1);
    expect(matchQualityNameToLevelIndex(levels, "1080p")).toBe(2);
  });
});

describe("manifestLevelCapIndex", () => {
  it("caps by manifest height for default quality name", () => {
    const levels = [{ height: 480 }, { height: 720 }, { height: 1080 }];
    expect(manifestLevelCapIndex(levels, "720p")).toBe(1);
    expect(manifestLevelCapIndex(levels, "1080p")).toBe(2);
  });

  it("parses resolution strings", () => {
    expect(parseQualityNameToHeight("1080p")).toBe(1080);
    expect(parseQualityNameToHeight("1920x1080")).toBe(1080);
    expect(parseQualityNameToHeight("auto")).toBeUndefined();
  });
});