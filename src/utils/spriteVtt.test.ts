import { describe, expect, it } from "vitest";
import { parseSpriteVtt, spriteBackgroundPosition } from "./spriteVtt";

describe("parseSpriteVtt", () => {
  it("parses sprite thumbnail cues", () => {
    const cues = parseSpriteVtt(`WEBVTT

00:00:01.000 --> 00:00:06.000
sprite.jpg#xywh=0,0,160,90
`);
    expect(cues).toHaveLength(1);
    expect(cues[0]?.startSec).toBe(1);
    expect(spriteBackgroundPosition(cues[0]!.fragment)?.w).toBe(160);
  });
});