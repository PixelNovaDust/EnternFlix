import { describe, it, expect, vi, beforeEach } from "vitest";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/queryKeys";
import { seedPersonQueryCache } from "@/lib/query/prefetchPersonDetail";
import { personDetailFromListItem } from "@/services/content/personContent";

vi.mock("@/services/content/personContent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/content/personContent")>();
  return {
    ...actual,
    fetchPersonData: vi.fn().mockResolvedValue({
      id: "p1",
      slug: "jane",
      name: "Jane",
      verified: true,
      profile: "/jane.jpg",
      backdrop: "/jane-wide.jpg",
    }),
  };
});

describe("seedPersonQueryCache", () => {
  let client: QueryClient;

  beforeEach(() => {
    client = new QueryClient();
  });

  it("seeds list data then fetches full person detail", async () => {
    const listItem = {
      id: "p1",
      slug: "jane",
      name: "Jane",
      verified: true,
      profile: "/jane.jpg",
    };

    seedPersonQueryCache(client, "p1", listItem);

    expect(client.getQueryData(queryKeys.person("p1"))).toEqual(
      personDetailFromListItem(listItem),
    );

    await waitFor(() => {
      const data = client.getQueryData<{ seededFromList?: boolean }>(
        queryKeys.person("p1"),
      );
      expect(data?.seededFromList).toBeUndefined();
      expect(data).toMatchObject({ backdrop: "/jane-wide.jpg" });
    });
  });
});