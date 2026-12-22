import { describe, expect, it } from "vitest";
import {
  isWatchDoubleTapSeekPair,
  resolveWatchDoubleTapZone,
  resolveWatchPlayerZone,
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
  it("returns ±10s for edge zones only", () => {
    expect(watchDoubleTapSeekDelta("left")).toBe(-10);
    expect(watchDoubleTapSeekDelta("right")).toBe(10);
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

describe("resolveWatchPlayerZone", () => {
  it("uses clientX/width in standard landscape", () => {
    const rect = { left: 0, top: 0, width: 800, height: 400 };
    expect(resolveWatchPlayerZone(50, 200, rect, false)).toBe("left");
    expect(resolveWatchPlayerZone(400, 200, rect, false)).toBe("center");
    expect(resolveWatchPlayerZone(750, 200, rect, false)).toBe("right");
  });

  it("maps clientY/height when rotated 90deg in portrait force-landscape", () => {
    const rect = { left: 0, top: 0, width: 400, height: 800 };
    expect(resolveWatchPlayerZone(200, 50, rect, true)).toBe("left");
    expect(resolveWatchPlayerZone(200, 400, rect, true)).toBe("center");
    expect(resolveWatchPlayerZone(200, 750, rect, true)).toBe("right");
  });
});