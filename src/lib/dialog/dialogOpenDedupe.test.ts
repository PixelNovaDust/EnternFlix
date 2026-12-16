import { describe, expect, it } from "vitest";
import { isDuplicateDialogOpen } from "./dialogOpenDedupe";
import type { DialogState } from "@/hooks/ui/useDialogManager";

const infoLayer = (titleId: string, isOpen = true): DialogState => ({
  type: "info",
  isOpen,
  title: "",
  movies: [],
  titleId,
});

describe("isDuplicateDialogOpen", () => {
  it("blocks a second open while the same title is in flight", () => {
    expect(
      isDuplicateDialogOpen({
        kind: "info",
        id: "42",
        stack: [],
        inFlight: { kind: "info", id: "42" },
      }),
    ).toBe(true);
  });

  it("blocks reopening the top info layer with the same id", () => {
    expect(
      isDuplicateDialogOpen({
        kind: "info",
        id: "42",
        stack: [infoLayer("42")],
        inFlight: null,
      }),
    ).toBe(true);
  });

  it("allows opening a different title", () => {
    expect(
      isDuplicateDialogOpen({
        kind: "info",
        id: "b",
        stack: [infoLayer("a")],
        inFlight: null,
      }),
    ).toBe(false);
  });
});