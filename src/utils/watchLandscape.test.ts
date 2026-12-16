import { describe, expect, it } from "vitest";
import { WATCH_LANDSCAPE_MEDIA_QUERY } from "./watchLandscape";

describe("watchLandscape", () => {
  it("uses the tablet/phone breakpoint", () => {
    expect(WATCH_LANDSCAPE_MEDIA_QUERY).toBe("(max-width: 1023px)");
  });
});