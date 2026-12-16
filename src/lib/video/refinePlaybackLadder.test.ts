import { describe, expect, it, vi } from "vitest";
import type { PlaybackData } from "@/types/playback";
import {
  hlsMasterRefineApiUrl,
  isAllowedMasterPlaylistPath,
  refinePlaybackLadder,
} from "./refinePlaybackLadder";

const basePlayback = (master: string): PlaybackData => ({
  durationSec: 120,
  streaming: { type: "HLS", masterPlaylist: master },
  video: { defaultQuality: "720p", qualities: [] },
  audio: { tracks: [] },
  thumbnails: [],
});

describe("isAllowedMasterPlaylistPath", () => {
  it("allows scoped master paths only", () => {
    expect(isAllowedMasterPlaylistPath("scenes/1/master.m3u8")).toBe(true);
    expect(isAllowedMasterPlaylistPath("../etc/passwd")).toBe(false);
    expect(isAllowedMasterPlaylistPath("scenes/1/video/720p/index.m3u8")).toBe(false);
  });
});

describe("refinePlaybackLadder", () => {
  it("loads CDN master directly when every variant is reachable", async () => {
    const master = "scenes/294918837648/master.m3u8";
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes("master.m3u8") && init?.method !== "HEAD" && !init?.headers) {
        return new Response(
          `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=854x480
video/480p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2,RESOLUTION=1280x720
video/720p/index.m3u8`,
          { status: 200 },
        );
      }
      return new Response("", { status: 200 });
    });

    const result = await refinePlaybackLadder(basePlayback(master), fetchImpl);
    expect(result.playbackSourceUrl).toContain("master.m3u8");
    expect(result.playback.video.qualities).toHaveLength(2);
  });

  it("skips master fetch when all API quality playlists are reachable", async () => {
    const master = "scenes/fast/master.m3u8";
    const fetchImpl = vi.fn(async (url: string) => {
      if (url.includes("master.m3u8")) {
        throw new Error("master should not be fetched");
      }
      return new Response("", { status: 200 });
    });

    const result = await refinePlaybackLadder(
      {
        ...basePlayback(master),
        video: {
          defaultQuality: "720p",
          qualities: [
            { name: "480p", resolution: "854x480", playlist: "scenes/fast/video/480p/index.m3u8" },
            { name: "720p", resolution: "1280x720", playlist: "scenes/fast/video/720p/index.m3u8" },
          ],
        },
      },
      fetchImpl,
    );

    expect(result.playbackSourceUrl).toContain("master.m3u8");
    expect(fetchImpl).not.toHaveBeenCalledWith(
      expect.stringContaining("master.m3u8"),
      expect.anything(),
    );
  });

  it("points at a single variant when only one rung exists", async () => {
    const master = "scenes/x/master.m3u8";
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes("master.m3u8") && init?.method !== "HEAD" && !init?.headers) {
        return new Response(
          `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=854x480
video/480p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2,RESOLUTION=1280x720
video/720p/index.m3u8`,
          { status: 200 },
        );
      }
      if (url.includes("480p")) {
        return new Response("", { status: 404 });
      }
      return new Response("", { status: 200 });
    });

    const result = await refinePlaybackLadder(basePlayback(master), fetchImpl);
    expect(result.playbackSourceUrl).toContain("video/720p/index.m3u8");
    expect(result.playback.video.qualities).toHaveLength(1);
  });

  it("uses refine API when some variants are missing", async () => {
    const master = "scenes/x/master.m3u8";
    let headCount = 0;
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes("master.m3u8") && (!init?.method || init.method === "GET") && !init?.headers) {
        return new Response(
          `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=640x360
video/360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2,RESOLUTION=854x480
video/480p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=3,RESOLUTION=1280x720
video/720p/index.m3u8`,
          { status: 200 },
        );
      }
      if (init?.method === "HEAD") {
        headCount += 1;
        if (url.includes("480p")) return new Response("", { status: 404 });
        return new Response("", { status: 200 });
      }
      if (url.includes("480p")) return new Response("", { status: 404 });
      return new Response("", { status: 200 });
    });

    const result = await refinePlaybackLadder(basePlayback(master), fetchImpl);
    expect(result.playbackSourceUrl).toBe(hlsMasterRefineApiUrl(master));
    expect(headCount).toBeGreaterThan(0);
    expect(result.playback.video.qualities.length).toBe(2);
  });
});