import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

vi.mock("@/lib/api/customAxios", () => ({
  default: {
    get: vi.fn(async () => ({
      data: { data: { items: [{ id: "a" }, { id: "b" }] } },
    })),
  },
}));

import customAxios from "@/lib/api/customAxios";
import { useBanner, useInfiniteDiscover } from "./useMovies";

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0 } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useBanner", () => {
  it("loads a content-type banner", async () => {
    (customAxios.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: {
        data: {
          id: 241851966341,
          slug: "hero",
          title: "Hero",
          overview: "Featured content",
          backdrop: "https://cdn/banner.jpg",
        },
      },
    });
    const { result } = renderHook(() => useBanner("MOVIE"), { wrapper });
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({
      id: "241851966341",
      slug: "hero",
      title: "Hero",
      overview: "Featured content",
      backdropUrl: "https://cdn/banner.jpg",
    });
    expect(customAxios.get).toHaveBeenCalledWith(
      "contents/banner?contentType=MOVIE",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });
});

describe("useInfiniteDiscover", () => {
  it("requests paginated discover pages and follows meta.pagination.hasNext", async () => {
    (customAxios.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: {
        data: [{ id: 7, slug: "seven", title: "Seven" }],
        meta: { pagination: { page: 1, hasNext: true, totalElements: 30 } },
      },
    });
    const { result } = renderHook(
      () => useInfiniteDiscover("latest", "movie", true, "alpha_asc"),
      { wrapper },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.pages[0].items[0]).toMatchObject({ id: "7" });
    expect(result.current.hasNextPage).toBe(true);
    expect(customAxios.get).toHaveBeenCalledWith(
      "contents/discover?type=latest&page=1&size=20&content=movie&sort=alpha_asc",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });
});
