import { describe, expect, it } from "vitest";
import {
  formatContentRatingBadge,
  getContentRatingDescription,
  normalizeContentRating,
} from "./contentRating";

describe("contentRating", () => {
  it("normalizes API and legacy values", () => {
    expect(normalizeContentRating("ADULT_18_PLUS")).toBe("ADULT_18_PLUS");
    expect(normalizeContentRating("18_PLUS")).toBe("ADULT_18_PLUS");
    expect(normalizeContentRating("unknown")).toBeUndefined();
  });

  it("formats badges for each supported rating", () => {
    expect(formatContentRatingBadge("ALL_AGES")).toBe("U/A");
    expect(formatContentRatingBadge("MATURE_16_PLUS")).toBe("U 16+");
    expect(formatContentRatingBadge("ADULT_18_PLUS")).toBe("A 18+");
    expect(formatContentRatingBadge("RESTRICTED_ADULT_21_PLUS")).toBe("A 21+");
  });

  it("returns maturity copy per rating", () => {
    expect(getContentRatingDescription("ALL_AGES")).toContain("all audiences");
    expect(getContentRatingDescription("MATURE_16_PLUS")).toContain("16");
    expect(getContentRatingDescription("ADULT_18_PLUS")).toContain("18");
    expect(getContentRatingDescription("RESTRICTED_ADULT_21_PLUS")).toContain(
      "21",
    );
  });
});