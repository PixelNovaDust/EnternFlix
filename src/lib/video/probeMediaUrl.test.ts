import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearProbeCache,
  getProbeCacheSize,
  isMediaUrlReachable,
} from "./probeMediaUrl";

describe("probeMediaUrl", () => {
  afterEach(() => {
    clearProbeCache();
  });

  it("uses redirect manual and cancels response bodies", async () => {
    const cancel = vi.fn().mockResolvedValue(undefined);
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      body: { cancel },
    } as unknown as Response);

    const ok = await isMediaUrlReachable("https://cdn.example/a.m3u8", fetchMock);
    expect(ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://cdn.example/a.m3u8",
      expect.objectContaining({ method: "HEAD", redirect: "manual" }),
    );
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it("does not cache transient timeouts or 5xx responses as false", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce({ ok: false, status: 503, body: null } as Response)
      .mockResolvedValueOnce({ ok: true, status: 200, body: null } as Response);

    expect(
      await isMediaUrlReachable("https://cdn.example/blip.m3u8", fetchMock),
    ).toBe(false);
    expect(getProbeCacheSize()).toBe(0);

    expect(
      await isMediaUrlReachable("https://cdn.example/blip.m3u8", fetchMock),
    ).toBe(true);
    expect(getProbeCacheSize()).toBe(1);
  });

  it("bounds cache size with LRU eviction", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      body: null,
    } as Response);

    for (let i = 0; i < 520; i++) {
      await isMediaUrlReachable(`https://cdn.example/${i}.m3u8`, fetchMock);
    }

    expect(getProbeCacheSize()).toBe(500);
  });

  it("respects caller AbortSignal without probing", async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchMock = vi.fn();

    expect(
      await isMediaUrlReachable(
        "https://cdn.example/aborted.m3u8",
        fetchMock,
        1000,
        controller.signal,
      ),
    ).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
