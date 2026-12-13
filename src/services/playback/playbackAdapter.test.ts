import { describe, expect, it } from "vitest";
import { normalizePlayback } from "./playbackAdapter";

describe("normalizePlayback", () => {
  it("uses canonical master.m3u8 when API type is HLS but path is mp4", () => {
    const result = normalizePlayback(
      {
        duration: 60,
        streaming: {
          type: "HLS",
          masterPlaylist:
            "scenes/294918837648/assets/202612131153/source.mp4",
        },
        video: { defaultQuality: "auto", qualities: [] },
        audio: { tracks: [] },
      },
      { scope: "scene" },
    );
    expect(result?.streaming.masterPlaylist).toBe(
      "scenes/294918837648/master.m3u8",
    );
    expect(result?.streaming.type).toBe("HLS");
  });

  it("preserves mp4 stream paths when API does not declare HLS", () => {
    const result = normalizePlayback(
      {
        duration: 60,
        streaming: {
          type: "MP4",
          masterPlaylist:
            "scenes/294918837648/assets/202612131153/source.mp4",
        },
        video: { defaultQuality: "auto", qualities: [] },
        audio: { tracks: [] },
      },
      { scope: "scene" },
    );
    expect(result?.streaming.masterPlaylist).toBe(
      "scenes/294918837648/assets/202612131153/source.mp4",
    );
    expect(result?.streaming.type).toBe("MP4");
  });

  it("rewrites legacy movie/ prefix to movies/ for movie scope", () => {
    const result = normalizePlayback(
      {
        duration: 60,
        streaming: { type: "HLS", masterPlaylist: "movie/208026024196/master.m3u8" },
        video: { defaultQuality: "auto", qualities: [] },
        audio: { tracks: [] },
      },
      { scope: "movie" },
    );
    expect(result?.streaming.masterPlaylist).toBe(
      "movies/208026024196/master.m3u8",
    );
  });

  it("marks HLS streams from m3u8 paths", () => {
    const result = normalizePlayback(
      {
        duration: 60,
        streaming: { masterPlaylist: "scenes/294918837648/master.m3u8" },
        video: { defaultQuality: "auto", qualities: [] },
        audio: { tracks: [] },
      },
      { scope: "scene" },
    );
    expect(result?.streaming.type).toBe("HLS");
  });

  it("maps the public playback manifest into app playback data", () => {
    const result = normalizePlayback({
      defaultLanguage: "en",
      duration: 635,
      maxResolution: "1920x1080",
      streaming: {
        type: "HLS",
        masterPlaylist: "movies/208026024196/master.m3u8",
      },
      video: {
        defaultQuality: "1080p",
        qualities: [
          {
            name: "1080p",
            resolution: "1920x1080",
            playlist: "movies/208026024196/video/1080p/index.m3u8",
          },
        ],
      },
      audio: {
        defaultLanguage: "en",
        tracks: [
          {
            id: "aud_en_default",
            language: "en",
            label: "Main",
            isDefault: true,
            playlist: "movies/208026024196/audio/index.m3u8",
          },
        ],
      },
      thumbnails: [{ path: "movies/208026024196/thumbnails/thumb_01.jpg", isPrimary: true }],
    });

    expect(result).toMatchObject({
      durationSec: 635,
      streaming: { masterPlaylist: "movies/208026024196/master.m3u8" },
      video: { defaultQuality: "1080p" },
      audio: { tracks: [{ id: "aud_en_default", isDefault: true }] },
      thumbnails: [{ isPrimary: true }],
    });
  });

  it("returns null when master playlist is missing", () => {
    expect(normalizePlayback({ duration: 10 })).toBeNull();
  });
});