import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

vi.mock("@/services/content/titleContent", () => ({
  fetchTitleData: vi.fn(),
}));

import { fetchTitleData } from "@/services/content/titleContent";
import { queryKeys } from "@/lib/query/queryKeys";
import { useTitle } from "./useTitle";

function createTestClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0, gcTime: 0 } },
  });
}

function wrapper({ children }: { children: ReactNode }) {
  const client = createTestClient();
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useTitle", () => {
  beforeEach(() => {
    (fetchTitleData as ReturnType<typeof vi.fn>).mockReset();
  });

  it("returns fetched title data", async () => {
    (fetchTitleData as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      content: { id: "t1", title: "Movie" },
      mediaType: "movie",
    });
    const { result } = renderHook(() => useTitle("t1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.content.title).toBe("Movie");
  });

  it("does not fetch when id is empty", async () => {
    renderHook(() => useTitle(""), { wrapper });
    await new Promise((r) => setTimeout(r, 0));
    expect(fetchTitleData).not.toHaveBeenCalled();
  });

  it("does not fetch when disabled", async () => {
    renderHook(() => useTitle("t1", false), { wrapper });
    await new Promise((r) => setTimeout(r, 0));
    expect(fetchTitleData).not.toHaveBeenCalled();
  });

  it("propagates fetch errors when no cache exists", async () => {
    (fetchTitleData as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error("not found"),
    );
    const client = createTestClient();
    const { result } = renderHook(() => useTitle("missing"), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    await waitFor(() => expect(result.current.fetchStatus).toBe("idle"));
    expect(result.current.status).toBe("error");
    expect(result.current.error?.message).toBe("not found");
  });

  it("keeps seeded cache when detail fetch fails", async () => {
    const client = createTestClient();
    client.setQueryData(queryKeys.title("seed-1"), {
      content: { id: "seed-1", title: "Seeded" },
      mediaType: "movie",
      seededFromList: true,
    });
    (fetchTitleData as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error("Network Error"),
    );

    const { result } = renderHook(() => useTitle("seed-1"), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data?.content.title).toBe("Seeded");
    expect(result.current.data?.seededFromList).toBe(true);
  });
});
