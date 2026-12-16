import { describe, expect, it } from "vitest";
import type { PlaybackData } from "@/types/playback";
import {
  resolvePlaybackQualityBadge,
  resolvePlaybackQualityIconTier,
} from "./playbackQuality";

function playbackWithHeights(
  resolutions: string[],
  maxResolution?: string,
): PlaybackData {
  return {
    durationSec: 100,
    streaming: { type: "HLS", masterPlaylist: "x.m3u8" },
    video: {
      defaultQuality: "auto",
      qualities: resolutions.map((resolution, index) => ({
        name: `q${index}`,
        resolution,
        playlist: `v${index}.m3u8`,
      })),
    },
    audio: { tracks: [] },
    thumbnails: [],
    maxResolution,
  };
}

describe("resolvePlaybackQualityBadge", () => {
  it("returns the highest quality badge", () => {
    expect(
      resolvePlaybackQualityBadge(
        playbackWithHeights(["1280x720", "1920x1080"], "1920x1080"),
      ),
    ).toBe("FHD");
    expect(
      resolvePlaybackQualityBadge(playbackWithHeights(["3840x2160"])),
    ).toBe("4K");
    expect(
      resolvePlaybackQualityBadge(playbackWithHeights(["7680x4320"])),
    ).toBe("8K");
    expect(resolvePlaybackQualityBadge(playbackWithHeights(["854x480"]))).toBe(
      "SD",
    );
    expect(resolvePlaybackQualityBadge(playbackWithHeights(["720p"]))).toBe(
      "HD",
    );
  });

  it("returns null when no resolution data exists", () => {
    expect(resolvePlaybackQualityBadge(null)).toBeNull();
  });
});

describe("resolvePlaybackQualityIconTier", () => {
  it("maps max height to icon tier", () => {
    expect(
      resolvePlaybackQualityIconTier(
        playbackWithHeights(["1280x720", "1920x1080"]),
      ),
    ).toBe("1080");
    expect(resolvePlaybackQualityIconTier(playbackWithHeights(["2560x1440"]))).toBe(
      "1440",
    );
    expect(resolvePlaybackQualityIconTier(playbackWithHeights(["3840x2160"]))).toBe(
      "2160",
    );
    expect(resolvePlaybackQualityIconTier(playbackWithHeights(["854x480"]))).toBe(
      "480",
    );
    expect(resolvePlaybackQualityIconTier(playbackWithHeights(["1280x720"]))).toBe(
      "720",
    );
  });
});