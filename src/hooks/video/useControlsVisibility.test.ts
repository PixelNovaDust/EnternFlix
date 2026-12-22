import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useControlsVisibility } from "./useControlsVisibility";
import { VIDEO_CONTROLS } from "@/constants/video";

describe("useControlsVisibility", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps controls visible while pointer is over the control bar without movement", () => {
    const { result } = renderHook(() => useControlsVisibility(true));

    act(() => {
      result.current.handleControlsPointerEnter();
    });

    act(() => {
      vi.advanceTimersByTime(VIDEO_CONTROLS.CONTROLS_HIDE_DELAY + 500);
    });

    expect(result.current.showControls).toBe(true);
  });

  it("hides after idle delay when pointer leaves the control bar", () => {
    const { result } = renderHook(() => useControlsVisibility(true));

    act(() => {
      result.current.handleControlsPointerEnter();
      result.current.handleControlsPointerLeave();
    });

    act(() => {
      vi.advanceTimersByTime(VIDEO_CONTROLS.CONTROLS_HIDE_DELAY);
    });

    expect(result.current.showControls).toBe(false);
  });

  it("does not hide immediately when the pointer leaves the player", () => {
    const { result } = renderHook(() => useControlsVisibility(true));

    act(() => {
      result.current.handleMouseMove();
      result.current.handleMouseLeave();
    });

    act(() => {
      vi.advanceTimersByTime(VIDEO_CONTROLS.CONTROLS_HIDE_DELAY - 1);
    });
    expect(result.current.showControls).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.showControls).toBe(false);
  });

  it("toggles controls visibility when playing and keeps them visible when paused", () => {
    const { result, rerender } = renderHook(
      ({ isPlaying }) => useControlsVisibility(isPlaying),
      { initialProps: { isPlaying: true } },
    );

    expect(result.current.showControls).toBe(true);

    act(() => {
      result.current.toggleControls();
    });
    expect(result.current.showControls).toBe(false);

    act(() => {
      result.current.toggleControls();
    });
    expect(result.current.showControls).toBe(true);

    act(() => {
      vi.advanceTimersByTime(VIDEO_CONTROLS.CONTROLS_HIDE_DELAY);
    });
    expect(result.current.showControls).toBe(false);

    rerender({ isPlaying: false });
    expect(result.current.showControls).toBe(true);

    act(() => {
      result.current.toggleControls();
    });
    expect(result.current.showControls).toBe(true);
  });
});