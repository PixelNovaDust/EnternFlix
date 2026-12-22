import { describe, expect, it } from "vitest";
import {
  WATCH_LANDSCAPE_MEDIA_QUERY,
  WATCH_PORTRAIT_MEDIA_QUERY,
} from "./watchLandscape";

describe("watchLandscape", () => {
  it("uses the tablet/phone breakpoint for touch helpers", () => {
    expect(WATCH_LANDSCAPE_MEDIA_QUERY).toBe("(max-width: 1023px)");
  });

  it("forces landscape layout when the viewport is portrait", () => {
    expect(WATCH_PORTRAIT_MEDIA_QUERY).toBe("(orientation: portrait)");
  });
});