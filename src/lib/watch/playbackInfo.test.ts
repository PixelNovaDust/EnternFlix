import { describe, expect, it } from "vitest";
import { playbackInfoFromContent } from "./playbackInfo";

describe("playbackInfoFromContent", () => {
  it("maps title overview and casts", () => {
    const info = playbackInfoFromContent({
      id: "1",
      title: "Test",
      overview: "About",
      casts: [{ id: "c1", name: "Actor" }],
    } as never);
    expect(info).toEqual({
      title: "Test",
      overview: "About",
      casts: [{ id: "c1", name: "Actor" }],
    });
  });
});