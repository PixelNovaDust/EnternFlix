import { describe, expect, it } from "vitest";
import {
  isWatchDoubleTapSeekPair,
  resolveWatchDoubleTapZone,
  watchDoubleTapSeekDelta,
} from "./watchDoubleTapSeek";

describe("resolveWatchDoubleTapZone", () => {
  const width = 400;

  it("uses outer quarters for left and right", () => {
    expect(resolveWatchDoubleTapZone(0, width)).toBe("left");
    expect(resolveWatchDoubleTapZone(99, width)).toBe("left");
    expect(resolveWatchDoubleTapZone(100, width)).toBe("center");
    expect(resolveWatchDoubleTapZone(300, width)).toBe("center");
    expect(resolveWatchDoubleTapZone(301, width)).toBe("right");
    expect(resolveWatchDoubleTapZone(399, width)).toBe("right");
  });
});

describe("watchDoubleTapSeekDelta", () => {
  it("returns ±5s for edge zones only", () => {
    expect(watchDoubleTapSeekDelta("left")).toBe(-5);
    expect(watchDoubleTapSeekDelta("right")).toBe(5);
    expect(watchDoubleTapSeekDelta("center")).toBeNull();
  });
});

describe("isWatchDoubleTapSeekPair", () => {
  it("matches two taps in the same edge zone within the interval", () => {
    expect(isWatchDoubleTapSeekPair(1000, "right", 1200, "right")).toBe(true);
    expect(isWatchDoubleTapSeekPair(1000, "left", 1299, "left")).toBe(true);
  });

  it("rejects center, mismatched zones, or slow second taps", () => {
    expect(isWatchDoubleTapSeekPair(1000, "center", 1100, "center")).toBe(
      false,
    );
    expect(isWatchDoubleTapSeekPair(1000, "left", 1100, "right")).toBe(false);
    expect(isWatchDoubleTapSeekPair(1000, "right", 1400, "right")).toBe(false);
  });
});