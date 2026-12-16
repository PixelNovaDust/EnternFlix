import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resetImageWarmQueueForTests, warmRemoteImage } from "./warmRemoteImage";

describe("warmRemoteImage", () => {
  const originalImage = global.Image;

  beforeEach(() => {
    resetImageWarmQueueForTests();
    class MockImage {
      decoding = "async";
      src = "";
    }
    // @ts-expect-error test stub
    global.Image = MockImage;
  });

  afterEach(() => {
    global.Image = originalImage;
    vi.restoreAllMocks();
  });

  it("no-ops on the server", () => {
    const prevWindow = global.window;
    // @ts-expect-error simulate SSR
    delete global.window;
    expect(() => warmRemoteImage("/x.jpg")).not.toThrow();
    global.window = prevWindow;
  });
});