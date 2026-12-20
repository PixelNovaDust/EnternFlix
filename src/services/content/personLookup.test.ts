import { beforeEach, describe, expect, it, vi } from "vitest";
import { findPersonByName } from "./personLookup";

const fetchGlobalSearch = vi.fn();

vi.mock("@/services/content/globalSearch", () => ({
  fetchGlobalSearch: (...args: unknown[]) => fetchGlobalSearch(...args),
}));

describe("findPersonByName", () => {
  beforeEach(() => fetchGlobalSearch.mockReset());

  it("prefers the exact name match and returns the numeric id as a string", async () => {
    fetchGlobalSearch.mockResolvedValue({
      scope: { persons: true, contents: false },
      persons: [
        {
          id: "1",
          slug: "natasha-nicole",
          name: "Natasha Nicole",
          verified: false,
        },
        {
          id: "2",
          slug: "natasha-nice",
          name: "Natasha Nice",
          verified: true,
        },
      ],
      contents: [],
      personsPagination: {},
      contentsPagination: {},
    });

    await expect(findPersonByName("natasha nice")).resolves.toMatchObject({
      id: "2",
      slug: "natasha-nice",
    });
    expect(fetchGlobalSearch).toHaveBeenCalledWith({
      q: "natasha nice",
      page: 1,
      size: 10,
    });
  });

  it("falls back to the first result and returns null when nothing matches", async () => {
    fetchGlobalSearch.mockResolvedValueOnce({
      scope: { persons: true, contents: false },
      persons: [{ id: "5", slug: "a", name: "A", verified: false }],
      contents: [],
      personsPagination: {},
      contentsPagination: {},
    });
    await expect(findPersonByName("Z")).resolves.toMatchObject({ id: "5" });

    fetchGlobalSearch.mockResolvedValueOnce({
      scope: { persons: true, contents: false },
      persons: [],
      contents: [],
      personsPagination: {},
      contentsPagination: {},
    });
    await expect(findPersonByName("Nobody")).resolves.toBeNull();
    await expect(findPersonByName("  ")).resolves.toBeNull();
  });
});