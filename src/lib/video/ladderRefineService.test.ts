import { describe, expect, it } from "vitest";
import type { PlaybackData } from "@/types/playback";
import {
  hlsMasterRefineApiUrl,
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