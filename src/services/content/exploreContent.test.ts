import { describe, expect, it } from "vitest";

import { getDiscoverExploreParams } from "@/services/content/exploreContent";

describe("exploreContent service", () => {
  it("returns discover params for explore dialog pagination", () => {
    expect(getDiscoverExploreParams("latestRelease")).toEqual({
      type: "latest",
      content: "all",
    });

    expect(getDiscoverExploreParams("latestMovies")).toEqual({
      type: "latest",
      content: "movie",
    });
  });

  it("returns undefined params for non-discover hooks", () => {
    expect(getDiscoverExploreParams("allMovies")).toBeUndefined();
  });
});
