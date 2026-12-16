import { describe, expect, it, vi } from "vitest";
import { normalizePlayback } from "./playbackAdapter";

const { testCdnBase } = vi.hoisted(() => ({
  testCdnBase: "https://cdn.test.local/",
}));

vi.mock("@/lib/env/env", () => ({
  config: {
    customApi: {
      imageBaseUrl: testCdnBase,
    },
  },
}));

const CDN = testCdnBase;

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
      `${CDN}scenes/294918837648/master.m3u8`,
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
      `${CDN}scenes/294918837648/assets/202612131153/source.mp4`,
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
      `${CDN}movies/208026024196/master.m3u8`,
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
      streaming: {
        masterPlaylist: `${CDN}movies/208026024196/master.m3u8`,
      },
      video: { defaultQuality: "1080p" },
      audio: {
        tracks: [
          {
            id: "aud_en_default",
            isDefault: true,
            playlist: `${CDN}movies/208026024196/audio/index.m3u8`,
          },
        ],
      },
      thumbnails: [
        { isPrimary: true, path: `${CDN}movies/208026024196/thumbnails/thumb_01.jpg` },
      ],
    });
    expect(result?.video.qualities[0]?.playlist).toBe(
      `${CDN}movies/208026024196/video/1080p/index.m3u8`,
    );
  });

  it("absolutizes scene playback manifest paths from the public API", () => {
    const result = normalizePlayback({
      watchScope: "scene",
      pathFolder: "scenes",
      duration: 2694,
      streaming: {
        type: "HLS",
        masterPlaylist: "scenes/294918837648/master.m3u8",
      },
      video: {
        defaultQuality: "720p",
        qualities: [
          {
            name: "480p",
            playlist: "scenes/294918837648/video/480p/index.m3u8",
          },
          {
            name: "720p",
            playlist: "scenes/294918837648/video/720p/index.m3u8",
          },
        ],
      },
      audio: {
        tracks: [
          {
            id: "aud_en_default",
            language: "en",
            label: "Main",
            isDefault: true,
            playlist: "scenes/294918837648/audio/index.m3u8",
          },
        ],
      },
      sprite: {
        image: "scenes/294918837648/sprite/sprite.jpg",
        vtt: "scenes/294918837648/sprite/sprite.vtt",
      },
    });

    expect(result?.streaming.masterPlaylist).toBe(
      `${CDN}scenes/294918837648/master.m3u8`,
    );
    expect(result?.streaming.playbackSourceUrl).toBe(
      `${CDN}scenes/294918837648/master.m3u8`,
    );
    expect(result?.video.qualities[1]?.playlist).toBe(
      `${CDN}scenes/294918837648/video/720p/index.m3u8`,
    );
    expect(result?.audio.tracks[0]?.playlist).toBe(
      `${CDN}scenes/294918837648/audio/index.m3u8`,
    );
    expect(result?.seekSprite?.imageUrl).toBe(
      `${CDN}scenes/294918837648/sprite/sprite.jpg`,
    );
  });

  it("returns null when master playlist is missing", () => {
    expect(normalizePlayback({ duration: 10 })).toBeNull();
  });

  it("keeps absolute CDN URLs from the public playback API", () => {
    const cdn = "https://cdn-dev.emm4bi8s.dev/";
    const result = normalizePlayback({
      watchScope: "scene",
      pathFolder: "scenes",
      duration: 2291,
      streaming: {
        type: "HLS",
        masterPlaylist: `${cdn}scenes/277321278688/master.m3u8`,
      },
      video: {
        defaultQuality: "1080p",
        qualities: [
          {
            name: "720p",
            resolution: "1280x720",
            playlist: `${cdn}scenes/277321278688/video/720p/index.m3u8`,
          },
        ],
      },
      audio: { tracks: [] },
    });

    expect(result?.streaming.masterPlaylist).toBe(
      `${cdn}scenes/277321278688/master.m3u8`,
    );
    expect(result?.video.qualities[0]?.playlist).toBe(
      `${cdn}scenes/277321278688/video/720p/index.m3u8`,
    );
  });

  it("preserves absolute audio playlist URLs from the API", () => {
    const cdn = "https://cdn-dev.emm4bi8s.dev/";
    const audioUrl = `${cdn}scenes/277321278688/audio/index.m3u8`;
    const result = normalizePlayback(
      {
        duration: 60,
        streaming: {
          type: "HLS",
          masterPlaylist: `${cdn}scenes/277321278688/master.m3u8`,
        },
        video: { defaultQuality: "auto", qualities: [] },
        audio: {
          tracks: [
            {
              id: "aud_en_default",
              language: "en",
              label: "Main",
              isDefault: true,
              playlist: audioUrl,
            },
          ],
        },
      },
      { scope: "scene" },
    );
    expect(result?.audio.tracks[0]?.playlist).toBe(audioUrl);
  });

  it("absolutizes preview.path for mp4 and hls previews", () => {
    const mp4 = normalizePlayback(
      {
        duration: 60,
        streaming: { type: "HLS", masterPlaylist: "scenes/1/master.m3u8" },
        preview: {
          path: "scenes/294918837648/preview/preview.mp4",
          durationSec: 60,
          startSec: 10,
        },
        video: { defaultQuality: "auto", qualities: [] },
        audio: { tracks: [] },
      },
      { scope: "scene" },
    );
    expect(mp4?.preview?.path).toBe(
      `${CDN}scenes/294918837648/preview/preview.mp4`,
    );
    expect(mp4?.preview?.durationSec).toBe(60);
    expect(mp4?.preview?.startSec).toBe(10);

    const hls = normalizePlayback(
      {
        duration: 60,
        streaming: { type: "HLS", masterPlaylist: "scenes/1/master.m3u8" },
        preview: { path: "scenes/2/preview/preview.m3u8" },
        video: { defaultQuality: "auto", qualities: [] },
        audio: { tracks: [] },
      },
      { scope: "scene" },
    );
    expect(hls?.preview?.path).toBe(
      `${CDN}scenes/2/preview/preview.m3u8`,
    );
  });
});