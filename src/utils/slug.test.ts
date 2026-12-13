import { describe, expect, it } from "vitest";
import { toSlug } from "./slug";

describe("toSlug", () => {
  it("converts a banner title to a URL slug", () => {
    expect(toSlug("Brazzers Exxxtra: After Hours")).toBe(
      "brazzers-exxxtra-after-hours",
    );
  });

  it("normalizes whitespace, punctuation, and accents", () => {
    expect(toSlug("  Déjà Vu & More  ")).toBe("deja-vu-more");
  });
});
