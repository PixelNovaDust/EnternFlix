import { describe, expect, it, vi } from "vitest";

const { info } = vi.hoisted(() => ({
  info: vi.fn(),
}));

vi.mock("@/lib/logger/logger", () => ({
  logger: { info },
}));

import { logPlaybackAnalytics } from "./playbackAnalytics";

describe("logPlaybackAnalytics", () => {
  it("logs structured playback events", () => {
    info.mockClear();
    logPlaybackAnalytics(
      "level_switched",
      { contentId: "c1", contentType: "movie" },
      { height: 720, auto: true },
    );
    expect(info).toHaveBeenCalledWith("[playback]", {
      event: "level_switched",
      contentId: "c1",
      contentType: "movie",
      height: 720,
      auto: true,
    });
  });
});