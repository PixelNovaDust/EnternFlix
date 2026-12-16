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
});