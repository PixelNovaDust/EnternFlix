import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { createPlaybackClock } from "./playbackClock";

describe("createPlaybackClock", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "requestAnimationFrame",
      (cb: FrameRequestCallback): number =>
        window.setTimeout(() => cb(performance.now()), 0) as unknown as number,
    );
    vi.stubGlobal("cancelAnimationFrame", (id: number) => {
      clearTimeout(id);
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("throttles snapshot notifications", async () => {
    const clock = createPlaybackClock(10);
    let revision = 0;
    clock.subscribe(() => {
      revision = clock.getSnapshot().revision;
    });

    clock.setCurrentTime(1);
    clock.setCurrentTime(2);
    clock.setCurrentTime(3);
    expect(revision).toBe(0);

    await vi.advanceTimersByTimeAsync(150);
    expect(clock.getSnapshot().currentTime).toBe(3);
    expect(revision).toBeGreaterThan(0);
    clock.dispose();
  });

  it("emits immediately when requested", () => {
    const clock = createPlaybackClock(10);
    let revision = 0;
    clock.subscribe(() => {
      revision = clock.getSnapshot().revision;
    });

    clock.setCurrentTime(5, { immediate: true });
    expect(clock.getSnapshot().currentTime).toBe(5);
    expect(revision).toBe(1);
    clock.dispose();
  });

  it("resets all fields", () => {
    const clock = createPlaybackClock(10);
    clock.setCurrentTime(10, { immediate: true });
    clock.setDuration(120, { immediate: true });
    clock.reset();
    const snap = clock.getSnapshot();
    expect(snap.currentTime).toBe(0);
    expect(snap.duration).toBe(0);
    clock.dispose();
  });
});