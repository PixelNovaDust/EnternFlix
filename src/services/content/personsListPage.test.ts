import { beforeEach, describe, expect, it, vi } from "vitest";
import customAxios from "@/lib/api/customAxios";
import { fetchPersonsListPage } from "./personsListPage";

const fetchGlobalSearch = vi.fn();

vi.mock("@/lib/api/customAxios", () => ({
  default: { get: vi.fn() },
}));

vi.mock("@/services/content/globalSearch", () => ({
  fetchGlobalSearch: (...args: unknown[]) => fetchGlobalSearch(...args),
}));

const get = vi.mocked(customAxios.get);

describe("fetchPersonsListPage", () => {
  beforeEach(() => {
    get.mockReset();
    fetchGlobalSearch.mockReset();
  });

  it("uses GET persons for empty queries", async () => {
    get.mockResolvedValue({
      data: {
        data: [{ id: 10, slug: "sara-retali", name: "Sara Retali", verified: true }],
        meta: {
          pagination: {
            page: 1,
            size: 20,
            totalElements: 1,
            totalPages: 1,
            hasNext: false,
            hasPrevious: false,
          },
        },
      },
    });

    const page = await fetchPersonsListPage("   ", "alphabetical", "asc", 1);

    expect(get).toHaveBeenCalledWith("persons?page=1&size=20", {
      signal: undefined,
    });
    expect(fetchGlobalSearch).not.toHaveBeenCalled();
    expect(page.results).toHaveLength(1);
    expect(page.results[0]?.id).toBe("10");
  });

  it("uses global search for non-empty queries instead of missing search/persons", async () => {
    fetchGlobalSearch.mockResolvedValue({
      scope: { persons: true, contents: false },
      persons: [
        { id: "20", slug: "sara-retali", name: "Sara Retali", verified: true },
      ],
      contents: [],
      personsPagination: {
        page: 1,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
      },
      contentsPagination: {},
    });

    const page = await fetchPersonsListPage("Sara", "alphabetical", "asc", 1);

    expect(fetchGlobalSearch).toHaveBeenCalledWith({
      q: "Sara",
      sort: "alphabetical",
      direction: "asc",
      page: 1,
      size: 20,
      signal: undefined,
    });
    expect(get).not.toHaveBeenCalled();
    expect(page.results).toHaveLength(1);
    expect(page.results[0]?.id).toBe("20");
  });
});
