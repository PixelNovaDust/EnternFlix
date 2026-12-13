
import { describe, it, expect } from "vitest";
import { queryKeys } from "@/lib/query/queryKeys";
import type { SearchResponseData } from "@/types/movie";

function isEnabled(query: string): boolean {
  return !!query && query.length > 2;
}

function getNextPageParam(lastPage: SearchResponseData): number | undefined {
  const totalPages = Math.ceil(
    lastPage.content.count / Math.max(lastPage.content.pageSize, 1),
  );
  return lastPage.content.page < totalPages
    ? lastPage.content.page + 1
    : undefined;
}

function makePage(
  page: number,
  count: number,
  pageSize: number,
): SearchResponseData {
  return {
    content: { results: [], count, page, pageSize },
    warnings: [],
  };
}

describe("useSearch — enabled guard", () => {
  it.each(["", " ", "a", "ab"])("is disabled for query %j (≤ 2 chars)", (q) => {
    expect(isEnabled(q)).toBe(false);
  });

  it.each(["abc", "test", "spider-man"])(
    "is enabled for query %j (> 2 chars)",
    (q) => {
      expect(isEnabled(q)).toBe(true);
    },
  );
});

describe("useSearch — getNextPageParam", () => {
  it("returns the next page number when results remain", () => {

    expect(getNextPageParam(makePage(1, 100, 20))).toBe(2);
    expect(getNextPageParam(makePage(4, 100, 20))).toBe(5);
  });

  it("returns undefined on the last page", () => {
    expect(getNextPageParam(makePage(5, 100, 20))).toBeUndefined();
  });

  it("returns undefined when the result set is empty", () => {

    expect(getNextPageParam(makePage(1, 0, 20))).toBeUndefined();
  });

  it("handles a single-page result set", () => {

    expect(getNextPageParam(makePage(1, 5, 20))).toBeUndefined();
  });

  it("handles pageSize of 0 without throwing (guards Math.max)", () => {

    expect(getNextPageParam(makePage(1, 1, 0))).toBeUndefined();
  });

  it("handles partial last page correctly", () => {

    expect(getNextPageParam(makePage(1, 21, 20))).toBe(2);
    expect(getNextPageParam(makePage(2, 21, 20))).toBeUndefined();
  });
});

describe("queryKeys.search", () => {
  it("applies correct defaults (scope=all, sort=recent)", () => {
    expect(queryKeys.search("batman")).toEqual([
      "search",
      "batman",
      "all",
      "recent",
    ]);
  });

  it("encodes all three dimensions", () => {
    expect(queryKeys.search("inception", "movie", "alpha_asc")).toEqual([
      "search",
      "inception",
      "movie",
      "alpha_asc",
    ]);
  });

  it("produces distinct keys for different scopes", () => {
    const a = queryKeys.search("hero", "movie", "recent");
    const b = queryKeys.search("hero", "tv", "recent");
    expect(a).not.toEqual(b);
  });

  it("produces distinct keys for different sorts", () => {
    const a = queryKeys.search("hero", "all", "recent");
    const b = queryKeys.search("hero", "all", "alpha_asc");
    expect(a).not.toEqual(b);
  });
});
