import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

function makeRequest(body: unknown): Request {
  return new Request("http://localhost:8443/api/media/refine-playback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/media/refine-playback", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("rejects malformed payloads with 400 instead of crashing with 500", async () => {
    const res = await POST(
      makeRequest({
        streaming: { type: "HLS", masterPlaylist: "scenes/1/master.m3u8" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("rejects foreign-origin masterPlaylist without making outbound requests", async () => {
    const fetchSpy = vi.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    const res = await POST(
      makeRequest({
        durationSec: 100,
        streaming: {
          type: "HLS",
          masterPlaylist: "http://169.254.169.254/latest/meta-data/movies/1/master.m3u8",
        },
        video: { defaultQuality: "auto", qualities: [] },
        audio: { tracks: [] },
      }),
    );
    expect(res.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects SSRF URLs in video.qualities[].playlist", async () => {
    const fetchSpy = vi.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    const res = await POST(
      makeRequest({
        durationSec: 100,
        streaming: {
          type: "HLS",
          masterPlaylist: "scenes/1/master.m3u8",
        },
        video: {
          defaultQuality: "1080p",
          qualities: [
            {
              name: "1080p",
              resolution: "1920x1080",
              playlist: "http://127.0.0.1:8080/internal",
            },
          ],
        },
        audio: { tracks: [] },
      }),
    );
    expect(res.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects path traversal in masterPlaylist", async () => {
    const fetchSpy = vi.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    const res = await POST(
      makeRequest({
        durationSec: 100,
        streaming: {
          type: "HLS",
          masterPlaylist: "movies/../master.m3u8",
        },
        video: { defaultQuality: "auto", qualities: [] },
        audio: { tracks: [] },
      }),
    );
    expect(res.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
