import { describe, expect, it } from "vitest";
import { shouldPrefetchHref } from "./routing";

describe("shouldPrefetchHref", () => {
  it("disables prefetch for watch and heavy browse routes", () => {
    expect(shouldPrefetchHref("/watch?id=1&type=scene")).toBe(false);
    expect(shouldPrefetchHref("/browse/pornstars")).toBe(false);
    expect(shouldPrefetchHref("/browse/movies")).toBe(false);
    expect(shouldPrefetchHref("/movies/genre/action")).toBe(false);
  });

  it("disables prefetch on the main browse hub", () => {
    expect(shouldPrefetchHref("/browse")).toBe(false);
  });
});