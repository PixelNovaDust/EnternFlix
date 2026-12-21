import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

vi.mock("@/lib/api/customAxios", () => ({
  default: { get: vi.fn() },
}));

vi.mock("@/lib/api/refinePlaybackOnServer", () => ({
  refinePlaybackOnServer: vi.fn(
    async (playback: {
      streaming: { masterPlaylist: string; type: string };
    }) => ({
      ...playback,
      streaming: {
        ...playback.streaming,
        playbackSourceUrl: `/api/media/hls-master?path=${encodeURIComponent(playback.streaming.masterPlaylist)}`,
      },
    }),
  ),
}));

import customAxios from "@/lib/api/customAxios";
import { usePlayback } from "./usePlayback";

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0 } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("usePlayback", () => {
  beforeEach(() => {
    (customAxios.get as ReturnType<typeof vi.fn>).mockReset();
  });

  it("resolves with playback data on success", async () => {
    (customAxios.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: {
        data: {
          duration: 120,
          streaming: {
            type: "HLS",
            masterPlaylist: "movies/abc/master.m3u8",
          },
          video: { defaultQuality: "1080p", qualities: [] },
          audio: { tracks: [] },
          thumbnails: [],
        },
      },
    });
    const { result } = renderHook(
      () => usePlayback("movie", "abc", true, null, null, { refineLadder: false }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.streaming.masterPlaylist).toBe(
      "https://cdn.test.local/movies/abc/master.m3u8",
    );
    expect(result.current.data?.durationSec).toBe(120);
  });

  it("errors when API returns no data", async () => {
    (customAxios.get as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { data: null },
    });
    const { result } = renderHook(
      () => usePlayback("tv", "xyz", true, null, null, { refineLadder: false }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.isError).toBe(true), {
      timeout: 5000,
    });
    expect(result.current.error?.message).toMatch(/playback/i);
  });

  it("does not fetch when disabled", async () => {
    renderHook(() => usePlayback("movie", "abc", false), { wrapper });
    await new Promise((r) => setTimeout(r, 0));
    expect(customAxios.get).not.toHaveBeenCalled();
  });

  it("does not fetch when contentId is empty", async () => {
    renderHook(() => usePlayback("movie", ""), { wrapper });
    await new Promise((r) => setTimeout(r, 0));
    expect(customAxios.get).not.toHaveBeenCalled();
  });
});
