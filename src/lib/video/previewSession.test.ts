import { describe, expect, it } from "vitest";
import {
  claimPreviewSession,
  getPreviewSessionOwner,
  isPreviewSuppressedForBanner,
  releasePreviewSession,
} from "./previewSession";

describe("previewSession", () => {
  it("allows a single owner at a time", () => {
    expect(claimPreviewSession("banner")).toBe(true);
    expect(getPreviewSessionOwner()).toBe("banner");
    expect(claimPreviewSession("card")).toBe(false);
    releasePreviewSession("banner");
    expect(getPreviewSessionOwner()).toBe(null);
  });

  it("lets card preempt banner for hover preview", () => {
    claimPreviewSession("banner");
    expect(claimPreviewSession("card", { preempt: true })).toBe(true);
    expect(isPreviewSuppressedForBanner()).toBe(true);
    releasePreviewSession("card");
    expect(getPreviewSessionOwner()).toBe(null);
  });

  it("enforces strict priority so equal or lower owners cannot ping-pong", () => {
    expect(claimPreviewSession("title-dialog")).toBe(true);
    expect(claimPreviewSession("card", { preempt: true })).toBe(false);
    expect(claimPreviewSession("banner", { preempt: true })).toBe(false);
    expect(getPreviewSessionOwner()).toBe("title-dialog");
    releasePreviewSession("title-dialog");

    expect(claimPreviewSession("card")).toBe(true);
    expect(claimPreviewSession("title-dialog", { preempt: true })).toBe(true);
    expect(getPreviewSessionOwner()).toBe("title-dialog");
    releasePreviewSession("title-dialog");
  });
});
