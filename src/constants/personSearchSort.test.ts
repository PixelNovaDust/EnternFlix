import { describe, expect, it } from "vitest";
import {
  buildPersonSortSearchParams,
  parsePersonListSortFromParams,
} from "./personSearchSort";

describe("parsePersonListSortFromParams", () => {
  it("defaults to alphabetical asc when params are missing", () => {
    const params = new URLSearchParams();
    expect(parsePersonListSortFromParams(params)).toEqual({
      sort: "alphabetical",
      direction: "asc",
    });
  });

  it("reads sort and direction from the URL", () => {
    const params = new URLSearchParams("sort=recent&direction=desc");
    expect(parsePersonListSortFromParams(params)).toEqual({
      sort: "recent",
      direction: "desc",
    });
  });

  it("migrates legacy compound sort values", () => {
    const params = new URLSearchParams("sort=alphabetical_desc");
    expect(parsePersonListSortFromParams(params)).toEqual({
      sort: "alphabetical",
      direction: "desc",
    });
  });
});

describe("buildPersonSortSearchParams", () => {
  it("omits params for default A–Z", () => {
    const params = buildPersonSortSearchParams("alphabetical", "asc");
    expect(params.toString()).toBe("");
  });

  it("sets sort and direction for non-default sorts", () => {
    const params = buildPersonSortSearchParams("latest", "asc");
    expect(params.toString()).toBe("sort=latest&direction=asc");
  });
});