import { describe, expect, it } from "vitest";
import type { PlaybackData } from "@/types/playback";
import {
  buildHlsMasterPlaylistResponse,
  hlsMasterRefineApiUrl,
  refinePlaybackLadder,
  shouldSkipClientLadderRefine,
} from "./ladderRefineService";

const base = (): PlaybackData => ({
  durationSec: 1,
  streaming: { type: "HLS", masterPlaylist: "scenes/1/master.m3u8" },
  video: { defaultQuality: "auto", qualities: [] },
  audio: { tracks: [] },
  thumbnails: [],
});

describe("shouldSkipClientLadderRefine", () => {
  it("skips when ladderValidated is true", () => {
    const playback = base();
    playback.streaming.ladderValidated = true;
    expect(shouldSkipClientLadderRefine(playback)).toBe(true);
  });

  it("does not skip by default", () => {
    expect(shouldSkipClientLadderRefine(base())).toBe(false);
  });
});

describe("hlsMasterRefineApiUrl", () => {
  it("includes manifest revision when provided", () => {
    const url = hlsMasterRefineApiUrl("scenes/9/master.m3u8", "rev-2");
    expect(url).toContain("rev=rev-2");
    expect(url).toContain("path=scenes%2F9%2Fmaster.m3u8");
  });
});

describe("ladderRefineService security & parsing", () => {
  it("rejects foreign origins and traversal in buildHlsMasterPlaylistResponse", async () => {
    const fetchMock = async () => {
      throw new Error("should not fetch");
    };
    const foreign = await buildHlsMasterPlaylistResponse(
      "https://evil.example/movies/1/master.m3u8",
      fetchMock,
    );
    expect(foreign.ok).toBe(false);
    if (!foreign.ok) expect(foreign.status).toBe(400);

    const traversal = await buildHlsMasterPlaylistResponse(
      "movies/../master.m3u8",
      fetchMock,
    );
    expect(traversal.ok).toBe(false);
    if (!traversal.ok) expect(traversal.status).toBe(400);
  });

  it("accepts valid #EXTM3U playlists containing substring 404", async () => {
    const playback = base();
    playback.streaming.masterPlaylist = "https://cdn.test.local/scenes/404/master.m3u8";
    const playlist = `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=4040000,RESOLUTION=1920x1080
1080p/index.m3u8
`;
    const fetchMock = async (_url: string, init?: RequestInit) => {
      if (init?.method === "HEAD") {
        return new Response(null, { status: 200 });
      }
      return new Response(playlist, { status: 200 });
    };

    const result = await refinePlaybackLadder(playback, fetchMock);
    expect(result.playbackSourceUrl).toBe(
      "https://cdn.test.local/scenes/404/master.m3u8",
    );
  });
});