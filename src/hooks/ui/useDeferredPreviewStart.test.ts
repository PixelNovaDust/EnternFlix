import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDeferredPreviewStart } from "./useDeferredPreviewStart";

describe("useDeferredPreviewStart", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("stays false when disabled", () => {
    const { result } = renderHook(() => useDeferredPreviewStart(false));
    expect(result.current).toBe(false);
    act(() => {
      vi.runAllTimers();
    });
    expect(result.current).toBe(false);
  });

  it("becomes true after idle timeout fallback", () => {
    const { result } = renderHook(() => useDeferredPreviewStart(true, 2000));
    expect(result.current).toBe(false);
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(result.current).toBe(true);
  });
});