import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import {
  DialogProvider,
  resetDialogRestorationGuard,
  useDialogManager,
} from "./useDialogManager";

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(DialogProvider, null, children);

const mockSearchParams = vi.hoisted(() => ({
  params: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams.params,
  usePathname: () => "/browse",
}));

vi.mock("@/utils/dynamicImports", () => ({
  DynamicDialogRenderer: () => null,
}));

beforeEach(() => {
  vi.useFakeTimers();
  mockSearchParams.params = new URLSearchParams();
  resetDialogRestorationGuard();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useDialogManager", () => {
  it("starts with a closed/empty dialog state", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });
    expect(result.current.dialogState).toEqual({
      type: null,
      isOpen: false,
      title: "",
      movies: [],
    });
    expect(result.current.dialogStack).toHaveLength(0);
    expect(result.current.hasBackNavigation).toBe(false);
  });

  it("opens an explore dialog immediately", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });
    act(() => {
      result.current.openExploreDialog("Action", []);
    });
    expect(result.current.dialogState.type).toBe("explore");
    expect(result.current.dialogState.isOpen).toBe(true);
    expect(result.current.dialogState.title).toBe("Action");
  });

  it("opens an info dialog immediately when stack is empty", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });
    act(() => {
      result.current.openInfoDialog("title-123");
    });
    expect(result.current.dialogState.type).toBe("info");
    expect(result.current.dialogState.titleId).toBe("title-123");
    expect(result.current.dialogState.isOpen).toBe(true);
  });

  it("restores ?title= only once and stays closed after dismiss", () => {
    mockSearchParams.params = new URLSearchParams("title=from-url");

    const { result, rerender } = renderHook(() => useDialogManager(), { wrapper });

    expect(result.current.dialogState.type).toBe("info");
    expect(result.current.dialogState.titleId).toBe("from-url");

    act(() => {
      result.current.closeDialog();
      vi.advanceTimersByTime(510);
    });

    expect(result.current.dialogStack).toHaveLength(0);
    expect(result.current.dialogState.isOpen).toBe(false);

    rerender();
    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(result.current.dialogStack).toHaveLength(0);
    expect(result.current.dialogState.type).not.toBe("info");
  });

  it("stacks an info dialog on top of an explore dialog after the transition delay", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });

    act(() => {
      result.current.openExploreDialog("Trending", []);
    });
    act(() => {
      result.current.openInfoDialog("title-9");
    });

    expect(result.current.isTransitioning).toBe(true);
    expect(result.current.dialogState.type).toBe("explore");
    expect(result.current.dialogState.isOpen).toBe(false);

    act(() => {
      vi.advanceTimersByTime(560);
    });

    expect(result.current.dialogState.type).toBe("info");
    expect(result.current.dialogState.isOpen).toBe(true);
    expect(result.current.dialogStack).toHaveLength(2);
    expect(result.current.hasBackNavigation).toBe(true);
    expect(result.current.isTransitioning).toBe(false);
  });

  it("pops the top dialog when goBack is called", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });

    act(() => {
      result.current.openExploreDialog("Trending", []);
    });
    act(() => {
      result.current.openInfoDialog("title-9");
    });
    act(() => {
      vi.advanceTimersByTime(560);
    });
    expect(result.current.dialogStack).toHaveLength(2);

    act(() => {
      result.current.goBack();
    });
    act(() => {
      vi.advanceTimersByTime(510);
    });

    expect(result.current.dialogStack).toHaveLength(1);
    expect(result.current.dialogState.type).toBe("explore");
    expect(result.current.dialogState.isOpen).toBe(true);
  });

  it("clears the entire stack when closeDialog is called", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });

    act(() => {
      result.current.openExploreDialog("Trending", []);
    });
    act(() => {
      result.current.openInfoDialog("title-9");
    });
    act(() => {
      vi.advanceTimersByTime(560);
    });

    act(() => {
      result.current.closeDialog();
    });
    act(() => {
      vi.advanceTimersByTime(510);
    });

    expect(result.current.dialogStack).toHaveLength(0);
    expect(result.current.dialogState.isOpen).toBe(false);
  });

  it("restores explore when going back from a stacked title dialog", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });

    act(() => {
      result.current.openExploreDialog("Latest", [], undefined, "latest", "movie", true);
    });
    act(() => {
      result.current.openInfoDialog("title-42");
    });
    act(() => {
      vi.advanceTimersByTime(560);
    });

    expect(result.current.dialogStack).toHaveLength(2);
    expect(result.current.hasBackNavigation).toBe(true);

    act(() => {
      result.current.goBack();
    });
    act(() => {
      vi.advanceTimersByTime(510);
    });

    expect(result.current.dialogStack).toHaveLength(1);
    expect(result.current.dialogState.type).toBe("explore");
    expect(result.current.dialogState.isOpen).toBe(true);
    expect(result.current.dialogState.title).toBe("Latest");
    expect(result.current.dialogState.discoverType).toBe("latest");
  });

  it("is a no-op when openInfoDialog is called during a transition", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });
    act(() => {
      result.current.openExploreDialog("Trending", []);
    });
    act(() => {
      result.current.openInfoDialog("title-1");
    });

    act(() => {
      result.current.openInfoDialog("title-2");
    });
    act(() => {
      vi.advanceTimersByTime(560);
    });

    expect(result.current.dialogState.titleId).toBe("title-1");
  });
});
