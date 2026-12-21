import { describe, expect, it } from "vitest";
import {
  buildWatchUrl,
  getContentRating,
  sanitizeInternalRedirectPath,
  truncateText,
} from "./contentHelpers";
import type { Movie } from "@/types/movie";

function makeMovie(partial: Partial<Movie> = {}): Movie {
  return {
    id: "m-1",
    backdropPath: "/backdrop.jpg",
    ...partial,
  };
}

describe("contentHelpers", () => {
  it("returns explicit content rating when provided", () => {
    expect(getContentRating(makeMovie({ contentRating: "ADULT_18_PLUS" }))).toBe(
      "A 18+",
    );
    expect(
      getContentRating(makeMovie({ contentRating: "RESTRICTED_ADULT_21_PLUS" })),
    ).toBe("A 21+");
    expect(getContentRating(makeMovie({ contentRating: "ALL_AGES" }))).toBe(
      "U/A",
    );
    expect(getContentRating(makeMovie({ contentRating: "18_PLUS" }))).toBe(
      "A 18+",
    );
  });

  it("derives rating from string genre IDs", () => {
    const movie = makeMovie({
      genres: [{ id: "27", name: "Horror" }],
      releaseDate: "2024-01-01",
    });
    expect(getContentRating(movie)).toBe("U/A 16+");
  });

  it("truncates text at max length", () => {
    expect(truncateText("abcdef", 4)).toBe("abc...");
  });

  it("builds watch urls with API content type values", () => {
    expect(buildWatchUrl(42, "MOVIE")).toBe("/watch?id=42&type=MOVIE");
    expect(buildWatchUrl(42, "EPISODE")).toBe("/watch?id=42&type=EPISODE");
    expect(buildWatchUrl(42, "SCENE")).toBe("/watch?id=42&type=SCENE");
  });

  it("carries dialog query params through watch for back-navigation restore", () => {
    expect(
      buildWatchUrl(9, "MOVIE", {
        from: "/browse",
        search: "?title=abc&cast=xyz&q=hello&from=https://evil.example",
      }),
    ).toBe(
      "/watch?id=9&type=MOVIE&from=%2Fbrowse&title=abc&cast=xyz&q=hello",
    );
  });

  it("sanitizes internal redirect paths", () => {
    expect(sanitizeInternalRedirectPath("/browse/movies?genre=action")).toBe(
      "/browse/movies?genre=action",
    );
    expect(sanitizeInternalRedirectPath("https://evil.example")).toBeNull();
    expect(sanitizeInternalRedirectPath("//evil.example")).toBeNull();
    expect(sanitizeInternalRedirectPath("/\\evil.example")).toBeNull();
    expect(sanitizeInternalRedirectPath("javascript:alert(1)")).toBeNull();
    expect(sanitizeInternalRedirectPath("/browse\nSet-Cookie:a=b")).toBeNull();
    expect(sanitizeInternalRedirectPath("")).toBeNull();
  });
});
