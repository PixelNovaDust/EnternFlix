import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/queryKeys";
import { seedTitleQueryCache, titleDataFromMovie } from "./seedTitleCache";
import type { Movie } from "@/types/movie";

vi.mock("@/services/content/titleContent", () => ({
  fetchTitleData: vi.fn(),
}));

import { fetchTitleData } from "@/services/content/titleContent";

beforeEach(() => {
  vi.mocked(fetchTitleData).mockReset();
  vi.mocked(fetchTitleData).mockRejectedValue(new Error("network"));
});

const sampleMovie: Movie = {
  id: "abc-123",
  title: "Sample Title",
  backdropPath: "/backdrop.jpg",
  contentType: "MOVIE",
};

describe("seedTitleQueryCache", () => {
  it("writes title query data from a list movie", () => {
    const client = new QueryClient();
    seedTitleQueryCache(client, "abc-123", sampleMovie);

    const cached = client.getQueryData(queryKeys.title("abc-123"));
    expect(cached).toMatchObject(titleDataFromMovie(sampleMovie));
    expect(cached).toEqual(
      expect.objectContaining({ seededFromList: true }),
    );
  });

  it("no-ops for empty title id", () => {
    const client = new QueryClient();
    seedTitleQueryCache(client, "", sampleMovie);
    expect(client.getQueryCache().getAll()).toHaveLength(0);
  });

  it("fetches full title after seeding placeholder data", async () => {
    vi.mocked(fetchTitleData).mockResolvedValueOnce({
      content: {
        ...sampleMovie,
        overview: "Full synopsis",
        casts: [{ id: "c1", name: "Performer One" }],
        genres: [{ id: "g1", name: "Genre" }],
      },
      mediaType: "movie",
    });

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    seedTitleQueryCache(client, "abc-123", sampleMovie);

    await vi.waitFor(() => {
      const cached = client.getQueryData(queryKeys.title("abc-123")) as
        | { seededFromList?: boolean }
        | undefined;
      expect(cached?.seededFromList).toBeUndefined();
    });

    expect(fetchTitleData).toHaveBeenCalledWith(
      "abc-123",
      expect.any(AbortSignal),
    );
    const cached = client.getQueryData(queryKeys.title("abc-123")) as {
      seededFromList?: boolean;
      content: { overview?: string; casts?: unknown[] };
    };
    expect(cached.seededFromList).toBeUndefined();
    expect(cached.content.overview).toBe("Full synopsis");
    expect(cached.content.casts).toHaveLength(1);
  });
});