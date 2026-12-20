import { describe, expect, it } from "vitest";
import {
  globalSearchFiltersForMetadata,
  omitPornstarLabel,
  showsPerformersInExploreFilters,
} from "./metadataExploreFilters";

describe("globalSearchFiltersForMetadata", () => {
  it("maps content facets to global search params", () => {
    expect(
      globalSearchFiltersForMetadata("Brazzers", "studios", "brazzers"),
    ).toEqual({ studio: "brazzers" });
    expect(globalSearchFiltersForMetadata("Anal", "tags", "anal")).toEqual({
      taxonomy: "anal",
    });
    expect(globalSearchFiltersForMetadata("Romance", "genres", "romance")).toEqual({
      genre: "romance",
    });
  });

  it("maps person facets", () => {
    expect(globalSearchFiltersForMetadata("MILF", "categories", "milf")).toEqual({
      category: "milf",
    });
    expect(
      globalSearchFiltersForMetadata("Deepthroat", "specialties", "deepthroat"),
    ).toEqual({ specialty: "deepthroat" });
    expect(globalSearchFiltersForMetadata("Director", "roles")).toEqual({
      q: "Director",
    });
    expect(globalSearchFiltersForMetadata("Scene Title", "known-for")).toEqual({
      q: "Scene Title",
    });
  });
});

describe("omitPornstarLabel", () => {
  it("drops pornstar from roles/tags lists", () => {
    expect(omitPornstarLabel(["Director", "Pornstar", "MILF"])).toEqual([
      "Director",
      "MILF",
    ]);
  });
});

describe("showsPerformersInExploreFilters", () => {
  it("is true only for category and specialty facets", () => {
    expect(showsPerformersInExploreFilters({ category: "milf" })).toBe(true);
    expect(showsPerformersInExploreFilters({ specialty: "anal" })).toBe(true);
    expect(showsPerformersInExploreFilters({ q: "star" })).toBe(false);
    expect(showsPerformersInExploreFilters({ studio: "x" })).toBe(false);
  });
});