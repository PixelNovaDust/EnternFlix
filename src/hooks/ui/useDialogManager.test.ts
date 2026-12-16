import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  DIALOG_LAYER_TRANSITION_MS,
  DIALOG_STACK_PUSH_MS,
} from "@/constants/dialogTransitions";
import {
  DialogProvider,
  resetDialogRestorationGuard,
  useDialogManager,
} from "./useDialogManager";

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return createElement(
    QueryClientProvider,
    { client },
    createElement(DialogProvider, null, children),
  );
};

const afterLayerTransition = () =>
  vi.advanceTimersByTime(DIALOG_LAYER_TRANSITION_MS + 10);

const afterStackPush = () =>
  vi.advanceTimersByTime(DIALOG_STACK_PUSH_MS + 10);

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

  it("opens ?title= once per pathname+title and stays closed after dismiss", () => {
    mockSearchParams.params = new URLSearchParams("title=from-url");

    const { result, rerender } = renderHook(() => useDialogManager(), { wrapper });

    expect(result.current.dialogState.type).toBe("info");
    expect(result.current.dialogState.titleId).toBe("from-url");

    act(() => {
      result.current.closeDialog();
      afterLayerTransition();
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

  it("opens a different ?title= deep link in the same session", () => {
    mockSearchParams.params = new URLSearchParams("title=first");

    const { result, rerender } = renderHook(() => useDialogManager(), { wrapper });

    expect(result.current.dialogState.titleId).toBe("first");

    act(() => {
      result.current.closeDialog();
      afterLayerTransition();
    });

    mockSearchParams.params = new URLSearchParams("title=second");
    rerender();
    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(result.current.dialogState.type).toBe("info");
    expect(result.current.dialogState.titleId).toBe("second");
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
      afterStackPush();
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
      afterStackPush();
    });
    expect(result.current.dialogStack).toHaveLength(2);

    act(() => {
      result.current.goBack();
    });
    act(() => {
      afterLayerTransition();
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
      afterStackPush();
    });

    act(() => {
      result.current.closeDialog();
    });
    act(() => {
      afterLayerTransition();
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
      afterStackPush();
    });

    expect(result.current.dialogStack).toHaveLength(2);
    expect(result.current.hasBackNavigation).toBe(true);

    act(() => {
      result.current.goBack();
    });
    act(() => {
      afterLayerTransition();
    });

    expect(result.current.dialogStack).toHaveLength(1);
    expect(result.current.dialogState.type).toBe("explore");
    expect(result.current.dialogState.isOpen).toBe(true);
    expect(result.current.dialogState.title).toBe("Latest");
    expect(result.current.dialogState.discoverType).toBe("latest");
  });

  it("queues the latest openInfoDialog when called during a transition", () => {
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
      afterStackPush();
    });
    act(() => {
      afterLayerTransition();
    });

    expect(result.current.dialogState.titleId).toBe("title-2");
  });

  it("ignores rapid duplicate openInfoDialog for the same title", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });

    act(() => {
      result.current.openInfoDialog("title-same");
      result.current.openInfoDialog("title-same");
    });

    expect(result.current.dialogStack).toHaveLength(1);
    expect(result.current.dialogState.titleId).toBe("title-same");
  });

  it("ignores duplicate openCastDialog while the cast layer is opening", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });

    act(() => {
      result.current.openExploreDialog("People", []);
    });
    act(() => {
      result.current.openCastDialog("p1", "Person One");
      result.current.openCastDialog("p1", "Person One");
    });
    act(() => {
      afterStackPush();
    });

    expect(result.current.dialogStack).toHaveLength(2);
    expect(result.current.dialogState.type).toBe("cast");
    expect(result.current.dialogState.castId).toBe("p1");
  });

  it("replaces the top info layer when opening another title from the title dialog", () => {
    const { result } = renderHook(() => useDialogManager(), { wrapper });

    act(() => {
      result.current.openInfoDialog("title-a");
    });
    act(() => {
      result.current.openInfoDialog("title-b");
    });
    act(() => {
      afterLayerTransition();
    });

    expect(result.current.dialogStack).toHaveLength(1);
    expect(result.current.dialogState.titleId).toBe("title-b");
    expect(result.current.dialogState.isOpen).toBe(true);
  });
});
