import { describe, it, expect } from "vitest";
import { getEffectiveColumnCount } from "./effectiveGridColumns";

describe("getEffectiveColumnCount", () => {
  it("maps person grid breakpoints", () => {
    expect(getEffectiveColumnCount(400, "person")).toBe(2);
    expect(getEffectiveColumnCount(700, "person")).toBe(3);
    expect(getEffectiveColumnCount(1600, "person")).toBe(7);
  });

  it("maps 6-column movie grid breakpoints", () => {
    expect(getEffectiveColumnCount(400, 6)).toBe(1);
    expect(getEffectiveColumnCount(700, 6)).toBe(2);
    expect(getEffectiveColumnCount(1400, 6)).toBe(6);
  });
});