import { describe, expect, it } from "vitest";
import { absolutizeHlsMasterPlaylist } from "./absolutizeHlsMaster";

describe("absolutizeHlsMasterPlaylist", () => {
  it("rewrites relative variant URIs to absolute CDN URLs", () => {
    const master = `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=1
video/720p/index.m3u8
`;
    const out = absolutizeHlsMasterPlaylist(
      master,
      "https://cdn.example/scenes/1/master.m3u8",
    );
    expect(out).toContain("https://cdn.example/scenes/1/video/720p/index.m3u8");
  });

  it("rewrites relative audio URIs in EXT-X-MEDIA tags", () => {
    const master = `#EXTM3U
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",URI="audio/index.m3u8"
#EXT-X-STREAM-INF:BANDWIDTH=1
video/720p/index.m3u8
`;
    const out = absolutizeHlsMasterPlaylist(
      master,
      "https://cdn.example/scenes/277321278688/master.m3u8",
    );
    expect(out).toContain(
      'URI="https://cdn.example/scenes/277321278688/audio/index.m3u8"',
    );
  });
});