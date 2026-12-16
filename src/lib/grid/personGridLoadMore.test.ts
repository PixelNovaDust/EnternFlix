import { describe, expect, it } from "vitest";
import { personGridLoadMoreSkeletonCount } from "@/components/People/PersonGrid";

describe("personGridLoadMoreSkeletonCount", () => {
  it("fills a partial row and adds three loaders on the next row", () => {
    expect(personGridLoadMoreSkeletonCount(20, 7)).toBe(4);
  });

  it("adds only three loaders when the last row is full", () => {
    expect(personGridLoadMoreSkeletonCount(18, 6)).toBe(3);
  });
});