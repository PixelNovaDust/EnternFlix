"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { scheduleBrowseIdleWarmup } from "@/lib/browse/scheduleBrowseIdleWarmup";
import { usePathname, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  DIALOG_LAYER_TRANSITION_MS,
  DIALOG_STACK_PUSH_MS,
} from "@/constants/dialogTransitions";
import { prefetchTitleDetail } from "@/lib/query/prefetchTitleDetail";
import {
  prefetchPersonDetail,
  seedPersonQueryCache,
} from "@/lib/query/prefetchPersonDetail";
import type { PersonListItem } from "@/types/movie";
import { createDialogTransitionQueue } from "@/lib/dialog/dialogTransitionQueue";
import {
  type InFlightDialogOpen,
  isDuplicateDialogOpen,
} from "@/lib/dialog/dialogOpenDedupe";
import { seedTitleQueryCache } from "@/lib/query/seedTitleCache";
import { queryKeys } from "@/lib/query/queryKeys";
import type { PersonDetailData } from "@/services/content/personContent";
import { DynamicDialogRenderer as DialogRenderer } from "@/utils/dynamicImports";
import type { Movie } from "@/types/movie";
import type { DialogState } from "@/hooks/ui/useDialogManager";
import type { GlobalSearchFilterParams } from "@/types/search";
import {
  EXPLORE_QUERY_KEY,
  exploreDeepLinkMatchesStack,
  parseExploreDialogQuery,
  serializeExploreDialogToQuery,
} from "@/lib/dialog/exploreDialogUrl";

export interface OpenInfoDialogOptions {
  seedMovie?: Movie;
}

export interface OpenCastDialogOptions {
  seedPerson?: PersonListItem;
}

export type DialogMovieOpenTarget = Movie | number | string;

export interface DialogManagerValue {
  dialogState: DialogState;
  dialogStack: DialogState[];
  hasBackNavigation: boolean;
  isTransitioning: boolean;
  openExploreDialog: (
    title: string,
    movies: Movie[],
    zIndex?: number,
    discoverType?: string,
    discoverContent?: string,
    isPaginationEnabled?: boolean,
  ) => void;
  openSearchExploreDialog: (
    title: string,
    filters: GlobalSearchFilterParams,
    options?: { stack?: boolean; zIndex?: number },
  ) => void;
  openInfoDialog: (
    titleId: string,
    zIndex?: number,
    options?: OpenInfoDialogOptions,
  ) => void;
  openCastDialog: (
    castId: string,
    castName: string,
    backdropUrl?: string,
    zIndex?: number,
    options?: OpenCastDialogOptions,
  ) => void;
  replaceDialog: (newDialog: DialogState, onComplete?: () => void) => void;
  goBack: () => void;
  closeDialog: () => void;
  dismissAllDialogs: () => void;
}

export type DialogActionsValue = Pick<
  DialogManagerValue,
  | "openExploreDialog"
  | "openSearchExploreDialog"
  | "openInfoDialog"
  | "openCastDialog"
  | "replaceDialog"
  | "goBack"
  | "closeDialog"
  | "dismissAllDialogs"
>;

export type DialogRuntimeState = Pick<
  DialogManagerValue,
  "dialogState" | "dialogStack" | "hasBackNavigation" | "isTransitioning"
>;

const DialogActionsContext = createContext<DialogActionsValue | null>(null);
const DialogOpenContext = createContext(false);
const DialogRuntimeContext = createContext<DialogRuntimeState | null>(null);

const emptyDialogState: DialogState = {
  type: null,
  isOpen: false,
  title: "",
  movies: [],
};

/** Last `pathname` + `title` query consumed for deep-link open (avoids duplicate opens, allows new links). */
let lastConsumedTitleDeepLink: string | null = null;
/** Last `pathname` + `cast` query consumed for deep-link open. */
let lastConsumedCastDeepLink: string | null = null;
/** Last `pathname` + `explore` query consumed for deep-link open. */
let lastConsumedExploreDeepLink: string | null = null;

export function resetDialogRestorationGuard(): void {
  lastConsumedTitleDeepLink = null;
  lastConsumedCastDeepLink = null;
  lastConsumedExploreDeepLink = null;
}

function useDialogManagerState(): DialogManagerValue {
  const [dialogStack, setDialogStack] = useState<DialogState[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const dialogStackRef = useRef<DialogState[]>(dialogStack);
  const isTransitioningRef = useRef(isTransitioning);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionQueueRef = useRef(createDialogTransitionQueue());
  const inFlightDialogOpenRef = useRef<InFlightDialogOpen | null>(null);
  const hasSyncedQueryOnceRef = useRef(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    dialogStackRef.current = dialogStack;
  }, [dialogStack]);

  useEffect(() => {
    isTransitioningRef.current = isTransitioning;
  }, [isTransitioning]);

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  const scheduleTransition = useCallback(
    (fn: () => void, delayMs: number) => {
      clearTransitionTimer();
      transitionTimerRef.current = setTimeout(() => {
        transitionTimerRef.current = null;
        fn();
      }, delayMs);
    },
    [clearTransitionTimer],
  );

  useEffect(() => {
    return () => {
      clearTransitionTimer();
    };
  }, [clearTransitionTimer]);

  const clearInFlightIf = useCallback(
    (kind: InFlightDialogOpen["kind"], id: string) => {
      const current = inFlightDialogOpenRef.current;
      if (current?.kind === kind && current.id === id) {
        inFlightDialogOpenRef.current = null;
      }
    },
    [],
  );
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const syncDialogQueryParams = useCallback(
    (
      top:
        | { kind: "title"; value: string }
        | { kind: "cast"; value: string }
        | { kind: "explore"; value: string }
        | { kind: "none" },
    ) => {
      if (typeof window === "undefined") return;

      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      const url = new URL(window.location.href);
      url.searchParams.delete("title");
      url.searchParams.delete("cast");
      url.searchParams.delete(EXPLORE_QUERY_KEY);

      if (top.kind === "title") {
        url.searchParams.set("title", top.value);
      } else if (top.kind === "cast") {
        url.searchParams.set("cast", top.value);
      } else if (top.kind === "explore") {
        url.searchParams.set(EXPLORE_QUERY_KEY, top.value);
      }

      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      if (nextUrl === currentUrl) return;
      window.history.replaceState(window.history.state, "", nextUrl);
    },
    [],
  );

  const currentDialog = dialogStack[dialogStack.length - 1] || emptyDialogState;

  useEffect(() => {
    if (dialogStack.length === 0) {
      // Do not strip incoming deep-link query params before restoration runs.
      if (!hasSyncedQueryOnceRef.current) {
        hasSyncedQueryOnceRef.current = true;
        return;
      }
      syncDialogQueryParams({ kind: "none" });
      return;
    }

    hasSyncedQueryOnceRef.current = true;
    const topDialog = dialogStack[dialogStack.length - 1];
    if (!topDialog?.isOpen) {
      return;
    }

    if (topDialog.type === "info" && topDialog.titleId) {
      syncDialogQueryParams({ kind: "title", value: topDialog.titleId });
      return;
    }

    if (topDialog.type === "cast" && topDialog.castId) {
      syncDialogQueryParams({ kind: "cast", value: topDialog.castId });
      return;
    }

    if (topDialog.type === "explore") {
      const exploreParam = serializeExploreDialogToQuery(topDialog);
      if (exploreParam) {
        syncDialogQueryParams({ kind: "explore", value: exploreParam });
        return;
      }
    }

    syncDialogQueryParams({ kind: "none" });
  }, [dialogStack, syncDialogQueryParams]);

  const openExploreDialog = useCallback(
    (
      title: string,
      movies: Movie[],
      zIndex?: number,
      discoverType?: string,
      discoverContent?: string,
      isPaginationEnabled: boolean = false,
    ) => {
      const next: DialogState[] = [
        {
          type: "explore",
          isOpen: true,
          title,
          movies,
          zIndex,
          discoverType,
          discoverContent,
          isPaginationEnabled,
        },
      ];
      dialogStackRef.current = next;
      setDialogStack(next);
    },
    [],
  );

  const finishTransition = useCallback(() => {
    isTransitioningRef.current = false;
    setIsTransitioning(false);
  }, []);

  const pushExploreLayer = useCallback(
    (layer: DialogState) => {
      if (dialogStackRef.current.length > 0) {
        isTransitioningRef.current = true;
        setIsTransitioning(true);

        setDialogStack((prev) => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              isOpen: false,
            };
          }
          dialogStackRef.current = updated;
          return updated;
        });

        scheduleTransition(() => {
          setDialogStack((prev) => {
            const next = [...prev, layer];
            dialogStackRef.current = next;
            return next;
          });
          finishTransition();
        }, DIALOG_STACK_PUSH_MS);
      } else {
        dialogStackRef.current = [layer];
        setDialogStack([layer]);
      }
    },
    [finishTransition, scheduleTransition],
  );

  const openSearchExploreDialog = useCallback(
    (
      title: string,
      filters: GlobalSearchFilterParams,
      options?: { stack?: boolean; zIndex?: number },
    ) => {
      const exploreLayer: DialogState = {
        type: "explore",
        isOpen: true,
        title,
        movies: [],
        searchFilters: filters,
        isPaginationEnabled: true,
        zIndex: options?.zIndex ?? 10001,
      };

      if (options?.stack) {
        pushExploreLayer(exploreLayer);
        return;
      }

      dialogStackRef.current = [exploreLayer];
      setDialogStack([exploreLayer]);
    },
    [pushExploreLayer],
  );

  useEffect(() => {
    if (isTransitioning) return;
    if (!transitionQueueRef.current.hasPending()) return;
    transitionQueueRef.current.flush();
  }, [dialogStack, isTransitioning]);

  const replaceDialogRef = useRef<
    (newDialog: DialogState, onComplete?: () => void, fromQueue?: boolean) => void
  >(() => {});
  const openInfoDialogRef = useRef<
    (
      titleId: string,
      zIndex?: number,
      options?: OpenInfoDialogOptions,
      fromQueue?: boolean,
    ) => void
  >(() => {});
  const openCastDialogRef = useRef<
    (
      castId: string,
      castName: string,
      backdropUrl?: string,
      zIndex?: number,
      options?: OpenCastDialogOptions,
      fromQueue?: boolean,
    ) => void
  >(() => {});
  const closeDialogRef = useRef<(fromQueue?: boolean) => void>(() => {});

  const replaceDialog = useCallback(
    (newDialog: DialogState, onComplete?: () => void, fromQueue = false) => {
      if (isTransitioningRef.current && !fromQueue) {
        transitionQueueRef.current.enqueue(() =>
          replaceDialogRef.current(newDialog, onComplete, true),
        );
        return;
      }

      isTransitioningRef.current = true;
      setIsTransitioning(true);

      setDialogStack((prev) => {
        const updated = [...prev];
        if (updated.length > 0) {
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            isOpen: false,
          };
        }
        dialogStackRef.current = updated;
        return updated;
      });

      scheduleTransition(() => {
        setDialogStack((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { ...newDialog, isOpen: true };
          dialogStackRef.current = updated;
          return updated;
        });
        finishTransition();
        onComplete?.();
      }, DIALOG_LAYER_TRANSITION_MS);
    },
    [finishTransition, scheduleTransition],
  );

  const openInfoDialog = useCallback(
    (
      titleId: string,
      zIndex?: number,
      options?: OpenInfoDialogOptions,
      fromQueue = false,
    ) => {
      const stack = dialogStackRef.current;
      if (
        isDuplicateDialogOpen({
          kind: "info",
          id: titleId,
          stack,
          inFlight: inFlightDialogOpenRef.current,
        })
      ) {
        return;
      }

      if (isTransitioningRef.current && !fromQueue) {
        transitionQueueRef.current.enqueue(() =>
          openInfoDialogRef.current(titleId, zIndex, options, true),
        );
        return;
      }

      inFlightDialogOpenRef.current = { kind: "info", id: titleId };

      if (options?.seedMovie) {
        seedTitleQueryCache(queryClient, titleId, options.seedMovie);
      } else {
        prefetchTitleDetail(queryClient, titleId);
      }

      const infoLayer: DialogState = {
        type: "info",
        isOpen: true,
        title: "",
        movies: [],
        titleId,
        titleSeedMovie: options?.seedMovie,
        zIndex,
      };

      if (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (top.type === "info" && top.isOpen && top.titleId !== titleId) {
          replaceDialogRef.current(infoLayer, () => {
            clearInFlightIf("info", titleId);
          });
          return;
        }

        isTransitioningRef.current = true;
        setIsTransitioning(true);

        setDialogStack((prev) => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              isOpen: false,
            };
          }
          dialogStackRef.current = updated;
          return updated;
        });

        scheduleTransition(() => {
          setDialogStack((prev) => {
            const next = [...prev, infoLayer];
            dialogStackRef.current = next;
            return next;
          });
          finishTransition();
          clearInFlightIf("info", titleId);
        }, DIALOG_STACK_PUSH_MS);
      } else {
        dialogStackRef.current = [infoLayer];
        setDialogStack([infoLayer]);
        clearInFlightIf("info", titleId);
      }
    },
    [clearInFlightIf, finishTransition, queryClient, scheduleTransition],
  );

  const openCastDialog = useCallback(
    (
      castId: string,
      castName: string,
      backdropUrl?: string,
      zIndex?: number,
      options?: OpenCastDialogOptions,
      fromQueue = false,
    ) => {
      const stack = dialogStackRef.current;
      if (
        isDuplicateDialogOpen({
          kind: "cast",
          id: castId,
          stack,
          inFlight: inFlightDialogOpenRef.current,
        })
      ) {
        return;
      }

      if (isTransitioningRef.current && !fromQueue) {
        transitionQueueRef.current.enqueue(() =>
          openCastDialogRef.current(
            castId,
            castName,
            backdropUrl,
            zIndex,
            options,
            true,
          ),
        );
        return;
      }

      inFlightDialogOpenRef.current = { kind: "cast", id: castId };

      if (options?.seedPerson) {
        seedPersonQueryCache(queryClient, castId, options.seedPerson);
      } else {
        prefetchPersonDetail(queryClient, castId);
      }

      const castLayer: DialogState = {
        type: "cast",
        isOpen: true,
        title: castName,
        castId,
        castName,
        backdropUrl,
        movies: [],
        zIndex,
      };

      if (stack.length > 0) {
        isTransitioningRef.current = true;
        setIsTransitioning(true);

        setDialogStack((prev) => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              isOpen: false,
            };
          }
          dialogStackRef.current = updated;
          return updated;
        });

        scheduleTransition(() => {
          setDialogStack((prev) => {
            const next = [...prev, castLayer];
            dialogStackRef.current = next;
            return next;
          });
          finishTransition();
          clearInFlightIf("cast", castId);
        }, DIALOG_STACK_PUSH_MS);
      } else {
        dialogStackRef.current = [castLayer];
        setDialogStack([castLayer]);
        clearInFlightIf("cast", castId);
      }
    },
    [clearInFlightIf, finishTransition, queryClient, scheduleTransition],
  );

  const goBack = useCallback(() => {
    if (isTransitioningRef.current || dialogStackRef.current.length === 0) {
      return;
    }

    isTransitioningRef.current = true;
    setIsTransitioning(true);

    setDialogStack((prev) => {
      const updated = [...prev];
      if (updated.length > 0) {
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          isOpen: false,
        };
      }
      dialogStackRef.current = updated;
      return updated;
    });

    scheduleTransition(() => {
      setDialogStack((prev) => {
        const updated = prev.slice(0, -1);
        if (updated.length > 0) {
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            isOpen: true,
          };
        }
        dialogStackRef.current = updated;
        return updated;
      });
      finishTransition();
    }, DIALOG_LAYER_TRANSITION_MS);
  }, [finishTransition, scheduleTransition]);

  const closeDialog = useCallback(
    (fromQueue = false) => {
      if (isTransitioningRef.current && !fromQueue) {
        transitionQueueRef.current.enqueue(() => closeDialogRef.current(true));
        return;
      }

      isTransitioningRef.current = true;
      setIsTransitioning(true);

      setDialogStack((prev) => {
        const updated = [...prev];
        if (updated.length > 0) {
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            isOpen: false,
          };
        }
        dialogStackRef.current = updated;
        return updated;
      });

      scheduleTransition(() => {
        dialogStackRef.current = [];
        setDialogStack([]);
        inFlightDialogOpenRef.current = null;
        finishTransition();
      }, DIALOG_LAYER_TRANSITION_MS);
    },
    [finishTransition, scheduleTransition],
  );

  const hasBackNavigation = dialogStack.length > 1;

  const openExploreDialogRef = useRef(openExploreDialog);
  const openSearchExploreDialogRef = useRef(openSearchExploreDialog);

  useEffect(() => {
    replaceDialogRef.current = replaceDialog;
    openInfoDialogRef.current = openInfoDialog;
    openCastDialogRef.current = openCastDialog;
    closeDialogRef.current = closeDialog;
    openExploreDialogRef.current = openExploreDialog;
    openSearchExploreDialogRef.current = openSearchExploreDialog;
  }, [
    replaceDialog,
    openInfoDialog,
    openCastDialog,
    closeDialog,
    openExploreDialog,
    openSearchExploreDialog,
  ]);

  useEffect(() => {
    if (pathname === "/watch") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- close open dialogs when navigating to watch route
      setDialogStack((prev) => (prev.length === 0 ? prev : []));
      setIsTransitioning(false);
      return;
    }
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/watch") return;
    const titleParam = searchParams.get("title");
    if (!titleParam) return;
    const deepLinkKey = `${pathname}?title=${titleParam}`;
    if (lastConsumedTitleDeepLink === deepLinkKey) return;
    lastConsumedTitleDeepLink = deepLinkKey;
    openInfoDialogRef.current(titleParam);
  }, [searchParams, pathname]);

  useEffect(() => {
    if (pathname === "/watch") return;

    const castParam = searchParams.get("cast");
    if (!castParam) return;

    const deepLinkKey = `${pathname}?cast=${castParam}`;
    const top = dialogStack[dialogStack.length - 1];
    if (top?.type === "cast" && top.castId === castParam && top.isOpen) {
      lastConsumedCastDeepLink = deepLinkKey;
      return;
    }

    if (lastConsumedCastDeepLink === deepLinkKey) return;
    lastConsumedCastDeepLink = deepLinkKey;

    const cached = queryClient.getQueryData<PersonDetailData>(
      queryKeys.person(castParam),
    );
    const castName = cached?.name || top?.castName || "Performer";

    openCastDialogRef.current(castParam, castName, undefined, 10001);
  }, [searchParams, pathname, dialogStack, queryClient]);

  useEffect(() => {
    if (pathname === "/watch") return;

    const titleParam = searchParams.get("title");
    const castParam = searchParams.get("cast");
    if (titleParam || castParam) return;

    const exploreParam = searchParams.get(EXPLORE_QUERY_KEY);
    if (!exploreParam) return;

    const top = dialogStack[dialogStack.length - 1];
    if (exploreDeepLinkMatchesStack(exploreParam, top)) {
      lastConsumedExploreDeepLink = `${pathname}?${EXPLORE_QUERY_KEY}=${exploreParam}`;
      return;
    }

    const deepLinkKey = `${pathname}?${EXPLORE_QUERY_KEY}=${exploreParam}`;
    if (lastConsumedExploreDeepLink === deepLinkKey) return;
    lastConsumedExploreDeepLink = deepLinkKey;

    const parsed = parseExploreDialogQuery(exploreParam);
    if (!parsed) return;

    if (parsed.searchFilters) {
      openSearchExploreDialogRef.current(parsed.title, parsed.searchFilters);
      return;
    }

    if (parsed.isPaginationEnabled && parsed.discoverType) {
      openExploreDialogRef.current(
        parsed.title,
        [],
        undefined,
        parsed.discoverType,
        parsed.discoverContent ?? "all",
        true,
      );
      return;
    }

    openExploreDialogRef.current(parsed.title, []);
  }, [searchParams, pathname, dialogStack]);

  const dismissAllDialogs = useCallback(() => {
    clearTransitionTimer();
    transitionQueueRef.current.clear();
    inFlightDialogOpenRef.current = null;
    dialogStackRef.current = [];
    isTransitioningRef.current = false;
    setDialogStack([]);
    setIsTransitioning(false);
  }, [clearTransitionTimer]);

  return {
    dialogState: currentDialog,
    dialogStack,
    hasBackNavigation,
    isTransitioning,
    openExploreDialog,
    openSearchExploreDialog,
    openInfoDialog,
    openCastDialog,
    replaceDialog,
    goBack,
    closeDialog,
    dismissAllDialogs,
  };
}

export function DialogProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    scheduleBrowseIdleWarmup({ hls: true, titleDialog: true, castDialog: true });
  }, []);

  const manager = useDialogManagerState();
  const {
    dialogState,
    dialogStack,
    hasBackNavigation,
    isTransitioning,
    openExploreDialog,
    openSearchExploreDialog,
    openInfoDialog,
    openCastDialog,
    replaceDialog,
    goBack,
    closeDialog,
    dismissAllDialogs,
  } = manager;

  const actionsValue = useMemo<DialogActionsValue>(
    () => ({
      openExploreDialog,
      openSearchExploreDialog,
      openInfoDialog,
      openCastDialog,
      replaceDialog,
      goBack,
      closeDialog,
      dismissAllDialogs,
    }),
    [
      openExploreDialog,
      openSearchExploreDialog,
      openInfoDialog,
      openCastDialog,
      replaceDialog,
      goBack,
      closeDialog,
      dismissAllDialogs,
    ],
  );

  const runtimeValue = useMemo<DialogRuntimeState>(
    () => ({
      dialogState,
      dialogStack,
      hasBackNavigation,
      isTransitioning,
    }),
    [dialogState, dialogStack, hasBackNavigation, isTransitioning],
  );

  const handleTitleOpen = useCallback(
    (target: DialogMovieOpenTarget) => {
      if (typeof target === "object" && target !== null && "id" in target) {
        openInfoDialog(String(target.id), 10000, { seedMovie: target });
        return;
      }
      openInfoDialog(String(target), 10000);
    },
    [openInfoDialog],
  );

  return (
    <DialogActionsContext.Provider value={actionsValue}>
      <DialogOpenContext.Provider value={dialogState.isOpen}>
        <DialogRuntimeContext.Provider value={runtimeValue}>
          {children}
          <DialogRenderer
            dialogStack={dialogStack}
            hasBackNavigation={hasBackNavigation}
            onClose={closeDialog}
            onBack={goBack}
            onMovieClick={handleTitleOpen}
            onInfoDialogOpen={handleTitleOpen}
            onOpenCastDialog={openCastDialog}
          />
        </DialogRuntimeContext.Provider>
      </DialogOpenContext.Provider>
    </DialogActionsContext.Provider>
  );
}

export function useDialogActions(): DialogActionsValue {
  const context = useContext(DialogActionsContext);
  if (!context) {
    throw new Error("useDialogActions must be used within DialogProvider");
  }
  return context;
}

/** Subscribes only to open/closed — avoids list/card re-renders on stack transitions. */
export function useDialogIsOpen(): boolean {
  return useContext(DialogOpenContext);
}

export function useDialogRuntime(): DialogRuntimeState {
  const context = useContext(DialogRuntimeContext);
  if (!context) {
    throw new Error("useDialogRuntime must be used within DialogProvider");
  }
  return context;
}

export function useDialogManager(): DialogManagerValue {
  return { ...useDialogRuntime(), ...useDialogActions() };
}