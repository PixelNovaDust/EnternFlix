import { describe, it, expect, vi } from "vitest";
import {
  formatTime,
  parseVTT,
  parseVTTTimestamp,
  getCurrentSubtitle,
  buildContentPreviewPath,
  constructApiAssetUrl,
  constructVideoUrl,
  isHLSSupported,
  clampVolume,
  resolvePreviewVideoPath,
  isHlsMediaPath,
  inferPlaybackStreamKind,
  shouldProxyCdnHlsInBrowser,
} from "./videoHelpers";

vi.mock("@/lib/env/env", () => ({
  config: {
    customApi: {
      baseUrl: "https://api.test.local/api/v1/public",
      imageBaseUrl: "https://cdn.test.local/",
    },
  },
}));

describe("videoHelpers", () => {
  describe("shouldProxyCdnHlsInBrowser", () => {
    it("proxies HLS paths in test env only when env forces it", () => {
      expect(shouldProxyCdnHlsInBrowser("x.m3u8")).toBe(false);
      expect(shouldProxyCdnHlsInBrowser("x.mp4")).toBe(false);
    });
  });

  describe("isHlsMediaPath / inferPlaybackStreamKind", () => {
    it("detects HLS vs progressive sources", () => {
      expect(isHlsMediaPath("scenes/1/master.m3u8")).toBe(true);
      expect(isHlsMediaPath("scenes/1/assets/source.mp4")).toBe(false);
      expect(inferPlaybackStreamKind("scenes/1/master.m3u8")).toBe("hls");
      expect(
        inferPlaybackStreamKind("scenes/1/assets/202612131153/source.mp4"),
      ).toBe("progressive");
    });
  });

  describe("formatTime", () => {
    it("formats seconds as m:ss", () => {
      expect(formatTime(0)).toBe("0:00");
      expect(formatTime(5)).toBe("0:05");
      expect(formatTime(65)).toBe("1:05");
      expect(formatTime(600)).toBe("10:00");
    });

    it("returns 0:00 for invalid values", () => {
      expect(formatTime(NaN)).toBe("0:00");
      expect(formatTime(-1)).toBe("0:00");
      expect(formatTime(Infinity)).toBe("0:00");
    });
  });

  describe("parseVTTTimestamp", () => {
    it("parses HH:MM:SS.ms timestamps to seconds", () => {
      expect(parseVTTTimestamp("00:00:05.000")).toBe(5);
      expect(parseVTTTimestamp("00:01:30.500")).toBe(90.5);
      expect(parseVTTTimestamp("01:00:00.000")).toBe(3600);
    });

    it("accepts comma decimal separators", () => {
      expect(parseVTTTimestamp("00:00:01,250")).toBe(1.25);
    });

    it("parses MM:SS.ms timestamps to seconds", () => {
      expect(parseVTTTimestamp("01:30")).toBe(90);
      expect(parseVTTTimestamp("01:23.456")).toBeCloseTo(83.456);
    });

    it("returns 0 for unsupported formats", () => {
      expect(parseVTTTimestamp("invalid")).toBe(0);
    });
  });

  describe("parseVTT", () => {
    it("extracts cues with timing and text", () => {
      const vtt = [
        "WEBVTT",
        "",
        "00:00:00.000 --> 00:00:02.000",
        "Hello",
        "",
        "00:00:03.000 --> 00:00:05.000",
        "World",
        "line two",
      ].join("\n");

      const cues = parseVTT(vtt);
      expect(cues).toHaveLength(2);
      expect(cues[0]).toEqual({ start: 0, end: 2, text: "Hello" });
      expect(cues[1]).toEqual({ start: 3, end: 5, text: "World\nline two" });
    });

    it("returns an empty array when no cues exist", () => {
      expect(parseVTT("WEBVTT\n\n")).toEqual([]);
    });

    it("skips NOTE and STYLE blocks and strips inline markup", () => {
      const vtt = [
        "WEBVTT",
        "",
        "NOTE this --> is ignored",
        "ignored line",
        "",
        "STYLE",
        "::cue { color: white; }",
        "",
        "01:00.000 --> 01:02.500 align:start",
        "<i>Hello</i> <b>world</b>",
      ].join("\n");

      expect(parseVTT(vtt)).toEqual([
        { start: 60, end: 62.5, text: "Hello world" },
      ]);
    });
  });

  describe("getCurrentSubtitle", () => {
    const cues = [
      { start: 0, end: 2, text: "first" },
      { start: 3, end: 5, text: "second" },
    ];

    it("returns the cue text containing the current time", () => {
      expect(getCurrentSubtitle(cues, 1)).toBe("first");
      expect(getCurrentSubtitle(cues, 4)).toBe("second");
    });

    it("returns empty string when no cue matches", () => {
      expect(getCurrentSubtitle(cues, 10)).toBe("");
    });
  });

  describe("constructVideoUrl", () => {
    it("returns absolute http(s) urls unchanged", () => {
      expect(constructVideoUrl("https://example.com/v.m3u8")).toBe(
        "https://example.com/v.m3u8",
      );
      expect(constructVideoUrl("http://example.com/v.m3u8")).toBe(
        "http://example.com/v.m3u8",
      );
    });

    it("returns empty string for empty input", () => {
      expect(constructVideoUrl("")).toBe("");
    });

    it("joins relative paths against the explicit base", () => {
      expect(constructVideoUrl("clip.m3u8", "https://media.example/")).toBe(
        "https://media.example/clip.m3u8",
      );
      expect(constructVideoUrl("/clip.m3u8", "https://media.example")).toBe(
        "https://media.example/clip.m3u8",
      );
    });

    it("falls back to the configured image base url", () => {
      expect(constructVideoUrl("a.m3u8")).toBe("https://cdn.test.local/a.m3u8");
    });
  });

  describe("resolvePreviewVideoPath", () => {
    it("prefers trailer, then teaser, then clip, then preview, then bts", () => {
      const assets = [
        {
          type: "BTS" as const,
          keys: [{ id: "bts", value: "bts.m3u8" }],
        },
        {
          type: "CLIP" as const,
          keys: [{ id: "clip", value: "clip.m3u8" }],
        },
        {
          type: "TRAILER" as const,
          keys: [{ id: "trailer", value: "trailer.m3u8" }],
        },
      ];
      expect(
        resolvePreviewVideoPath({
          contentId: 1,
          contentType: "MOVIE",
          assets,
        }),
      ).toBe("trailer.m3u8");
    });

    it("prefers teaser over clip and preview", () => {
      expect(
        resolvePreviewVideoPath({
          contentId: 1,
          contentType: "MOVIE",
          assets: [
            { type: "CLIP", keys: [{ id: "c", value: "clip.m3u8" }] },
            { type: "TEASER", keys: [{ id: "t", value: "teaser.m3u8" }] },
          ],
        }),
      ).toBe("teaser.m3u8");
    });

    it("uses playback preview path before BTS when content id is present", () => {
      expect(
        resolvePreviewVideoPath({
          contentId: 42,
          contentType: "MOVIE",
          assets: [{ type: "BTS", keys: [{ id: "b", value: "bts.m3u8" }] }],
        }),
      ).toBe("movies/42/preview/preview.mp4");
    });

    it("uses playback preview path after clips and before PREVIEW asset", () => {
      expect(
        resolvePreviewVideoPath({
          contentId: 42,
          contentType: "SCENE",
          playbackPreviewPath: "scenes/42/preview/preview.mp4",
          assets: [
            { type: "CLIP", keys: [{ id: "c", value: "clip.m3u8" }] },
            { type: "PREVIEW", keys: [{ id: "p", value: "custom/preview.m3u8" }] },
          ],
        }),
      ).toBe("clip.m3u8");
      expect(
        resolvePreviewVideoPath({
          contentId: 42,
          contentType: "SCENE",
          playbackPreviewPath: "scenes/42/preview/preview.mp4",
          assets: [
            { type: "PREVIEW", keys: [{ id: "p", value: "custom/preview.m3u8" }] },
          ],
        }),
      ).toBe("scenes/42/preview/preview.mp4");
    });

    it("uses PREVIEW asset before generated path and BTS", () => {
      expect(
        resolvePreviewVideoPath({
          contentId: 42,
          contentType: "MOVIE",
          assets: [
            { type: "BTS", keys: [{ id: "b", value: "bts.m3u8" }] },
            { type: "PREVIEW", keys: [{ id: "p", value: "custom/preview.m3u8" }] },
          ],
        }),
      ).toBe("custom/preview.m3u8");
    });

    it("falls back to BTS only when no id and no higher-priority assets", () => {
      expect(
        resolvePreviewVideoPath({
          assets: [{ type: "BTS", keys: [{ id: "b", value: "bts.m3u8" }] }],
        }),
      ).toBe("bts.m3u8");
    });

    it("uses the generated preview path when no ranked assets exist", () => {
      expect(
        resolvePreviewVideoPath({
          contentId: 260020537112,
          contentType: "MOVIE",
          assets: [],
        }),
      ).toBe("movies/260020537112/preview/preview.mp4");
    });

    it("maps episode content to the tv preview folder", () => {
      expect(
        buildContentPreviewPath(99, "EPISODE"),
      ).toBe("tv/99/preview/preview.mp4");
    });

    it("maps scene content to the scenes preview folder", () => {
      expect(
        buildContentPreviewPath("scene-1", "SCENE"),
      ).toBe("scenes/scene-1/preview/preview.mp4");
    });
  });

  describe("constructApiAssetUrl", () => {
    it("resolves root-relative asset paths against the object-storage CDN", () => {
      expect(constructApiAssetUrl("/seed/content/demo/trailer.mp4")).toBe(
        "https://cdn.test.local/seed/content/demo/trailer.mp4",
      );
    });
  });

  describe("isHLSSupported", () => {
    it("returns true when the video element advertises HLS support", () => {
      const original = HTMLMediaElement.prototype.canPlayType;
      HTMLMediaElement.prototype.canPlayType = () => "probably";
      try {
        expect(isHLSSupported()).toBe(true);
      } finally {
        HTMLMediaElement.prototype.canPlayType = original;
      }
    });

    it("returns false when the video element does not support HLS", () => {
      const original = HTMLMediaElement.prototype.canPlayType;
      HTMLMediaElement.prototype.canPlayType = () => "";
      try {
        expect(isHLSSupported()).toBe(false);
      } finally {
        HTMLMediaElement.prototype.canPlayType = original;
      }
    });
  });

  describe("clampVolume", () => {
    it("clamps to the [0, 1] range", () => {
      expect(clampVolume(0.5)).toBe(0.5);
      expect(clampVolume(-0.1)).toBe(0);
      expect(clampVolume(2)).toBe(1);
    });
  });
});
