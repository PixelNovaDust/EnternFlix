import { describe, it, expect } from "vitest";
import { shouldMountDialogStackEntry } from "./dialogStackMount";
import type { DialogState } from "@/hooks/ui/useDialogManager";

const base = (overrides: Partial<DialogState>): DialogState => ({
  type: "explore",
  isOpen: true,
  title: "Row",
  movies: [],
  ...overrides,
});

describe("shouldMountDialogStackEntry", () => {
  it("mounts open layers regardless of index", () => {
    expect(shouldMountDialogStackEntry(base({ isOpen: true }), 0, 1)).toBe(
      true,
    );
  });

  it("mounts the top layer while it is closing", () => {
    expect(shouldMountDialogStackEntry(base({ isOpen: false }), 1, 1)).toBe(
      true,
    );
  });

  it("unmounts buried layers that are already closed", () => {
    expect(shouldMountDialogStackEntry(base({ isOpen: false }), 0, 1)).toBe(
      false,
    );
  });
});