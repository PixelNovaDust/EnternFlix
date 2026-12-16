import { describe, expect, it } from "vitest";
import {
  absolutizeHlsLineUris,
  buildFilteredHlsMaster,
  joinMediaPath,
  parseHlsMasterPlaylist,
  resolvePlaylistUri,
} from "./hlsMasterPlaylist";

const SAMPLE_MASTER = `#EXTM3U
#EXT-X-VERSION:4
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="main",DEFAULT=YES,AUTOSELECT=YES,URI="audio/index.m3u8"
#EXT-X-STREAM-INF:BANDWIDTH=1000000,RESOLUTION=854x480,AUDIO="aud"
video/480p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2000000,RESOLUTION=1280x720,AUDIO="aud"
video/720p/index.m3u8
`;

describe("parseHlsMasterPlaylist", () => {
  it("extracts stream variants and keeps preamble", () => {
    const parsed = parseHlsMasterPlaylist(SAMPLE_MASTER);
    expect(parsed.variants).toHaveLength(2);
    expect(parsed.variants[0]?.uri).toBe("video/480p/index.m3u8");
    expect(parsed.variants[1]?.resolution).toBe("1280x720");
    expect(parsed.preamble.some((line) => line.includes("EXT-X-MEDIA"))).toBe(true);
  });
});

describe("buildFilteredHlsMaster", () => {
  it("emits absolute variant URIs", () => {
    const parsed = parseHlsMasterPlaylist(SAMPLE_MASTER);
    const filtered = buildFilteredHlsMaster(parsed, [parsed.variants[1]!], (uri) =>
      resolvePlaylistUri("https://cdn.example/scenes/1/master.m3u8", uri),
    );
    expect(filtered).toContain("https://cdn.example/scenes/1/video/720p/index.m3u8");
    expect(filtered).not.toContain("480p");
  });

  it("absolutizes audio URI tags in the preamble", () => {
    const parsed = parseHlsMasterPlaylist(SAMPLE_MASTER);
    const masterUrl = "https://cdn.example/scenes/1/master.m3u8";
    const filtered = buildFilteredHlsMaster(parsed, parsed.variants, (uri) =>
      resolvePlaylistUri(masterUrl, uri),
    );
    expect(filtered).toContain('URI="https://cdn.example/scenes/1/audio/index.m3u8"');
  });
});

describe("absolutizeHlsLineUris", () => {
  it("leaves already-absolute URIs unchanged", () => {
    const line =
      '#EXT-X-MEDIA:URI="https://cdn.example/scenes/1/audio/index.m3u8"';
    expect(
      absolutizeHlsLineUris(line, () => "https://wrong.example/audio.m3u8"),
    ).toBe(line);
  });
});

describe("joinMediaPath", () => {
  it("joins master directory with relative variant path", () => {
    expect(joinMediaPath("scenes/9/", "video/720p/index.m3u8")).toBe(
      "scenes/9/video/720p/index.m3u8",
    );
  });
});