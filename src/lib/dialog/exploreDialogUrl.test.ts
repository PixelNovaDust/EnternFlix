import { describe, expect, it } from "vitest";
import {
  parseExploreDialogQuery,
  serializeExploreDialogToQuery,
} from "./exploreDialogUrl";
import type { DialogState } from "@/hooks/ui/useDialogManager";

const baseExplore = (
  overrides: Partial<DialogState>,
): DialogState => ({
  type: "explore",
  isOpen: true,
  title: "Test",
  movies: [],
  ...overrides,
});

describe("exploreDialogUrl", () => {
  it("serializes and parses category explore", () => {
    const dialog = baseExplore({
      title: "MILF",
      searchFilters: { category: "milf" },
    });
    const param = serializeExploreDialogToQuery(dialog);
    expect(param).toBe("category:milf");
    expect(parseExploreDialogQuery(param)?.searchFilters).toEqual({
      category: "milf",
    });
  });

  it("serializes discover pagination explore", () => {
    const dialog = baseExplore({
      title: "Latest Movies",
      discoverType: "latest",
      discoverContent: "movie",
      isPaginationEnabled: true,
    });
    expect(serializeExploreDialogToQuery(dialog)).toBe("discover:latest:movie");
    expect(parseExploreDialogQuery("discover:latest:movie")?.discoverType).toBe(
      "latest",
    );
  });
});