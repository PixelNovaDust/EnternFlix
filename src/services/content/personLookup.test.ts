import { beforeEach, describe, expect, it, vi } from "vitest";
import customAxios from "@/lib/api/customAxios";
import { findPersonByName } from "./personLookup";

vi.mock("@/lib/api/customAxios", () => ({
  default: { get: vi.fn() },
}));

const get = vi.mocked(customAxios.get);

describe("findPersonByName", () => {
  beforeEach(() => get.mockReset());

  it("prefers the exact name match and returns the numeric id as a string", async () => {
    get.mockResolvedValue({
      data: {
        data: [
          {
            id: 1,
            slug: "natasha-nicole",
            name: "Natasha Nicole",
            verified: false,
          },
          { id: 2, slug: "natasha-nice", name: "Natasha Nice", verified: true },
        ],
      },
    });

    await expect(findPersonByName("natasha nice")).resolves.toMatchObject({
      id: "2",
      slug: "natasha-nice",
    });
    expect(get.mock.calls[0][0]).toContain("persons/search?q=natasha+nice");
  });

  it("falls back to the first result and returns null when nothing matches", async () => {
    get.mockResolvedValueOnce({
      data: { data: [{ id: 5, slug: "a", name: "A", verified: false }] },
    });
    await expect(findPersonByName("Z")).resolves.toMatchObject({ id: "5" });

    get.mockResolvedValueOnce({ data: { data: [] } });
    await expect(findPersonByName("Nobody")).resolves.toBeNull();
    await expect(findPersonByName("  ")).resolves.toBeNull();
  });
});
