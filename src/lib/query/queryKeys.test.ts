import { describe, it, expect } from "vitest";
import { queryKeys } from "./queryKeys";

describe("queryKeys", () => {
  it("exposes stable static keys", () => {
    expect(queryKeys.taxonomies).toEqual(["taxonomies"]);
  });

  it("derives parameterized keys", () => {
    expect(queryKeys.title("42")).toEqual(["title", "42"]);
    expect(queryKeys.person("p1")).toEqual(["person", "p1"]);
    expect(queryKeys.socialPlatform("1")).toEqual(["socialPlatform", "1"]);
    expect(queryKeys.playback("movie", "id")).toEqual([
      "playback",
      "movie",
      "id",
      null,
      null,
    ]);
    expect(queryKeys.search("q")).toEqual(["search", "q", "all", "recent"]);
    expect(queryKeys.search("q", "tv", "popular")).toEqual([
      "search",
      "q",
      "tv",
      "popular",
    ]);
    expect(queryKeys.personsSearch("jane", "latest", "desc")).toEqual([
      "personsSearch",
      "jane",
      "latest",
      "desc",
    ]);
    expect(queryKeys.discover("movie", "popular")).toEqual([
      "discover",
      "movie",
      "popular",
    ]);
    expect(queryKeys.discoverInfinite("latest", "all")).toEqual([
      "discoverInfinite",
      "latest",
      "all",
      "",
    ]);
    expect(queryKeys.discoverInfinite("latest", "movie", "alpha_asc")).toEqual([
      "discoverInfinite",
      "latest",
      "movie",
      "alpha_asc",
    ]);
    expect(queryKeys.banner("movie")).toEqual(["banner", "movie"]);
    expect(queryKeys.taxonomies).toEqual(["taxonomies"]);
  });
});
