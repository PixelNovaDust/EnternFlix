import { describe, it, expect, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/queryKeys";
import { prefetchPersonListDetails } from "@/lib/query/prefetchPersonDetail";

const fetchPersonData = vi.fn();

vi.mock("@/services/content/personContent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/content/personContent")>();
  return {
    ...actual,
    fetchPersonData: (...args: unknown[]) => fetchPersonData(...args),
  };
});

describe("prefetchPersonListDetails", () => {
  it("seeds list rows and eventually hydrates full profiles", async () => {
    fetchPersonData.mockResolvedValue({
      id: "p1",
      slug: "jane",
      name: "Jane",
      verified: true,
      profile: "/jane.jpg",
      backdrop: "/wide.jpg",
      bio: "Bio",
    });

    const client = new QueryClient();
    prefetchPersonListDetails(client, [
      {
        id: "p1",
        slug: "jane",
        name: "Jane",
        verified: true,
        profile: "/jane.jpg",
      },
    ]);

    await vi.waitFor(() => {
      const data = client.getQueryData<{ bio?: string; seededFromList?: boolean }>(
        queryKeys.person("p1"),
      );
      expect(data?.bio).toBe("Bio");
      expect(data?.seededFromList).toBeUndefined();
    });
  });
});