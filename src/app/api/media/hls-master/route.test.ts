import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("GET /api/media/hls-master", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("rejects missing, foreign-origin, and traversal paths with 400", async () => {
    const fetchSpy = vi.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    const missing = await GET(
      new Request("http://localhost:8443/api/media/hls-master"),
    );
    expect(missing.status).toBe(400);

    const foreign = await GET(
      new Request(
        "http://localhost:8443/api/media/hls-master?path=https://evil.example/movies/1/master.m3u8",
      ),
    );
    expect(foreign.status).toBe(400);

    const traversal = await GET(
      new Request(
        "http://localhost:8443/api/media/hls-master?path=movies/../master.m3u8",
      ),
    );
    expect(traversal.status).toBe(400);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns rewritten master playlist with mpegurl content-type on success", async () => {
    const playlist = `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=1280x720
720p/index.m3u8
`;
    global.fetch = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      if (init?.method === "HEAD") {
        return new Response(null, { status: 200 });
      }
      return new Response(playlist, { status: 200 });
    }) as unknown as typeof fetch;

    const res = await GET(
      new Request(
        "http://localhost:8443/api/media/hls-master?path=scenes/42/master.m3u8",
      ),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain(
      "application/vnd.apple.mpegurl",
    );
    const body = await res.text();
    expect(body).toContain("#EXTM3U");
    expect(body).toContain("720p/index.m3u8");
  });

  it("returns 502 when upstream playlist is not valid #EXTM3U", async () => {
    global.fetch = vi.fn(async () => new Response("<html>err</html>", { status: 200 })) as unknown as typeof fetch;

    const res = await GET(
      new Request(
        "http://localhost:8443/api/media/hls-master?path=scenes/99/master.m3u8",
      ),
    );
    expect(res.status).toBe(502);
  });
});
