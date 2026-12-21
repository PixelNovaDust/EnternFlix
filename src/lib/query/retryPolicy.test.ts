import { describe, it, expect } from "vitest";
import {
  shouldRetryQuery,
  retryDelay,
  MAX_RETRIES,
  MAX_BACKOFF_MS,
} from "./retryPolicy";

function err(status?: number) {
  return status === undefined ? new Error("network") : { response: { status } };
}

describe("shouldRetryQuery", () => {
  it("never retries on 4xx client errors", () => {
    for (const s of [400, 401, 403, 404, 422, 429, 499]) {
      expect(shouldRetryQuery(0, err(s))).toBe(false);
      expect(shouldRetryQuery(1, err(s))).toBe(false);
    }
  });

  it("retries on 5xx server errors up to MAX_RETRIES", () => {
    expect(shouldRetryQuery(0, err(500))).toBe(true);
    expect(shouldRetryQuery(1, err(503))).toBe(true);
    expect(shouldRetryQuery(MAX_RETRIES, err(500))).toBe(false);
  });

  it("does not retry on network/timeout errors (no response.status)", () => {
    expect(shouldRetryQuery(0, err())).toBe(false);
    expect(shouldRetryQuery(0, null)).toBe(false);
    expect(shouldRetryQuery(0, undefined)).toBe(false);
  });
});

describe("retryDelay", () => {
  it("uses jittered exponential back-off", () => {
    for (let i = 0; i < 20; i++) {
      const d0 = retryDelay(0);
      expect(d0).toBeGreaterThanOrEqual(500);
      expect(d0).toBeLessThanOrEqual(1000);

      const d1 = retryDelay(1);
      expect(d1).toBeGreaterThanOrEqual(1000);
      expect(d1).toBeLessThanOrEqual(2000);

      const d2 = retryDelay(2);
      expect(d2).toBeGreaterThanOrEqual(2000);
      expect(d2).toBeLessThanOrEqual(4000);
    }
  });

  it("caps at MAX_BACKOFF_MS", () => {
    for (let i = 0; i < 20; i++) {
      expect(retryDelay(10)).toBeLessThanOrEqual(MAX_BACKOFF_MS);
      expect(retryDelay(10)).toBeGreaterThanOrEqual(MAX_BACKOFF_MS / 2);
      expect(retryDelay(20)).toBeLessThanOrEqual(MAX_BACKOFF_MS);
    }
  });
});
