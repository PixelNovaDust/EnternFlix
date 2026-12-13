import { describe, expect, it, vi } from "vitest";
import {
  hlsStreamUnavailableMessage,
  isBenignPlayError,
  isNonRetryableHlsHttpStatus,
  safePlay,
} from "./videoPlayback";

describe("videoPlayback", () => {
  it("treats AbortError as benign", () => {
    expect(isBenignPlayError({ name: "AbortError" })).toBe(true);
    expect(isBenignPlayError({ name: "NotAllowedError" })).toBe(true);
    expect(isBenignPlayError({ name: "Error" })).toBe(false);
  });

  it("safePlay resolves when play rejects with AbortError", async () => {
    const video = {
      play: () => Promise.reject(Object.assign(new Error("interrupted"), { name: "AbortError" })),
    } as unknown as HTMLVideoElement;
    await expect(safePlay(video)).resolves.toBeUndefined();
  });

  it("flags CDN missing object statuses as non-retryable", () => {
    expect(isNonRetryableHlsHttpStatus(404)).toBe(true);
    expect(isNonRetryableHlsHttpStatus(502)).toBe(true);
    expect(isNonRetryableHlsHttpStatus(500)).toBe(false);
    expect(hlsStreamUnavailableMessage(404)).toMatch(/missing on the CDN/i);
  });

  it("safePlay propagates other errors", async () => {
    const video = {
      play: vi.fn(() => Promise.reject(new Error("boom"))),
    } as unknown as HTMLVideoElement;
    await expect(safePlay(video)).rejects.toThrow("boom");
  });
});