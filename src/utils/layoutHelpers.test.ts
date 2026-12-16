import { describe, expect, it } from "vitest";
import {
  readMovieCardViewportPosition,
  computeMovieCardHoverNudgeX,
  getMovieCardHoverAnchor,
  getMovieCardHoverPositionClass,
} from "@/utils/layoutHelpers";

describe("getMovieCardHoverAnchor", () => {
  it("anchors the first row card to the left edge", () => {
    expect(
      getMovieCardHoverAnchor({
        viewportPosition: "right",
        isFirst: true,
      }),
    ).toBe("left");
  });
});

describe("computeMovieCardHoverNudgeX", () => {
  it("nudges left-anchored cards away from the viewport edge", () => {
    const rect = {
      left: 8,
      right: 288,
      width: 280,
      top: 0,
      bottom: 0,
      x: 8,
      y: 0,
      height: 0,
      toJSON: () => ({}),
    } as DOMRect;

    expect(
      computeMovieCardHoverNudgeX(rect, "left", 380, 1.1, 20),
    ).toBe(12);
  });

  it("nudges right-anchored cards away from the viewport edge", () => {
    const viewport = 1200;
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: viewport,
    });

    const rect = {
      left: viewport - 290,
      right: viewport - 10,
      width: 280,
      top: 0,
      bottom: 0,
      x: viewport - 290,
      y: 0,
      height: 0,
      toJSON: () => ({}),
    } as DOMRect;

    expect(
      computeMovieCardHoverNudgeX(rect, "right", 380, 1.1, 20),
    ).toBe(-10);

    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: originalInnerWidth,
    });
  });
});

describe("getMovieCardHoverPositionClass", () => {
  it("does not apply outward edge translates", () => {
    expect(getMovieCardHoverPositionClass("left")).toBe("left-0");
    expect(getMovieCardHoverPositionClass("right")).toBe("right-0");
  });
});