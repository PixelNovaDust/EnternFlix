import { describe, expect, it } from "vitest";
import {
  buildTaxonomyPath,
  contentTypeFromSection,
  isPersonTaxonomyType,
  isTaxonomyType,
  matchesTaxonomyValue,
  resolveTaxonomyLabel,
  sectionFromContentType,
  taxonomyPageSearchFilters,
} from "./taxonomy";

describe("taxonomy utils", () => {
  it("builds taxonomy paths with slugged values", () => {
    expect(buildTaxonomyPath("tv", "genres", "Award Nominee")).toBe(
      "/tv/genres/award-nominee",
    );
    expect(buildTaxonomyPath("movies", "tags", "Fan Favorite")).toBe(
      "/movies/tags/fan-favorite",
    );
  });

  it("maps sections and content types", () => {
    expect(contentTypeFromSection("movies")).toBe("movie");
    expect(contentTypeFromSection("scenes")).toBe("scene");
    expect(sectionFromContentType("tv")).toBe("tv");
  });

  it("identifies taxonomy kinds", () => {
    expect(isTaxonomyType("genres")).toBe(true);
    expect(isTaxonomyType("mood")).toBe(false);
    expect(isPersonTaxonomyType("specialties")).toBe(true);
    expect(isPersonTaxonomyType("genres")).toBe(false);
  });

  it("matches taxonomy values by slug", () => {
    expect(matchesTaxonomyValue(["Award Nominee"], "award-nominee")).toBe(
      true,
    );
    expect(
      matchesTaxonomyValue([{ id: "fan-favorite", name: "Fan Favorite" }], "fan-favorite"),
    ).toBe(true);
    expect(matchesTaxonomyValue(["Feature"], "gonzo")).toBe(false);
  });

  it("resolves taxonomy labels from known values", () => {
    expect(resolveTaxonomyLabel(["Award Nominee"], "award-nominee")).toBe(
      "Award Nominee",
    );
    expect(resolveTaxonomyLabel(undefined, "fan-favorite")).toBe(
      "Fan Favorite",
    );
  });

  it("builds scoped search filters for taxonomy collection pages", () => {
    expect(
      taxonomyPageSearchFilters("movies", "genres", "romance"),
    ).toEqual({ genre: "romance", contentType: "MOVIE" });
    expect(taxonomyPageSearchFilters("tv", "genres", "drama")).toEqual({
      genre: "drama",
      contentType: "EPISODE",
    });
    expect(taxonomyPageSearchFilters("scenes", "tags", "gonzo")).toEqual({
      taxonomy: "gonzo",
      contentType: "SCENE",
    });
  });
});
