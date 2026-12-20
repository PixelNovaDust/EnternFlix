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
  const transitionQueueRef = useRef(createDialogTransitionQueue());
  const inFlightDialogOpenRef = useRef<InFlightDialogOpen | null>(null);
  const queryClient = useQueryClient();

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
      window.history.replaceState(window.history.state, "", nextUrl);
    },
    [],
  );

  const currentDialog = dialogStack[dialogStack.length - 1] || emptyDialogState;

  useEffect(() => {
    if (dialogStack.length === 0) {
      syncDialogQueryParams({ kind: "none" });
      return;
    }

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
      setDialogStack([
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
      ]);
    },
    [],
  );

  const finishTransition = useCallback(() => {
    setIsTransitioning(false);
  }, []);

  const pushExploreLayer = useCallback(
    (layer: DialogState) => {
      if (dialogStack.length > 0) {
        setIsTransitioning(true);

        setDialogStack((prev) => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              isOpen: false,
            };
          }
          return updated;
        });

        setTimeout(() => {
          setDialogStack((prev) => [...prev, layer]);
          finishTransition();
        }, DIALOG_STACK_PUSH_MS);
      } else {
        setDialogStack([layer]);
      }
    },
    [dialogStack.length, finishTransition],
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

      setDialogStack([exploreLayer]);
    },
    [pushExploreLayer],
  );

  useEffect(() => {
    if (isTransitioning) return;
    if (!transitionQueueRef.current.hasPending()) return;
    transitionQueueRef.current.flush();
  }, [dialogStack, isTransitioning]);

  const replaceDialog = useCallback(
    (newDialog: DialogState, onComplete?: () => void, fromQueue = false) => {
      if (isTransitioning && !fromQueue) {
        transitionQueueRef.current.enqueue(() =>
          replaceDialog(newDialog, onComplete, true),
        );
        return;
      }

      setIsTransitioning(true);

      setDialogStack((prev) => {
        const updated = [...prev];
        if (updated.length > 0) {
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            isOpen: false,
          };
        }
        return updated;
      });

      setTimeout(() => {
        setDialogStack((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { ...newDialog, isOpen: true };
          return updated;
        });
        finishTransition();
        onComplete?.();
      }, DIALOG_LAYER_TRANSITION_MS);
    },
    [finishTransition, isTransitioning],
  );

  const openInfoDialog = useCallback(
    (
      titleId: string,
      zIndex?: number,
      options?: OpenInfoDialogOptions,
      fromQueue = false,
    ) => {
      if (
        isDuplicateDialogOpen({
          kind: "info",
          id: titleId,
          stack: dialogStack,
          inFlight: inFlightDialogOpenRef.current,
        })
      ) {
        return;
      }

      if (isTransitioning && !fromQueue) {
        transitionQueueRef.current.enqueue(() =>
          openInfoDialog(titleId, zIndex, options, true),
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

      if (dialogStack.length > 0) {
        const top = dialogStack[dialogStack.length - 1];
        if (
          top.type === "info" &&
          top.isOpen &&
          top.titleId !== titleId
        ) {
          replaceDialog(infoLayer, () => {
            clearInFlightIf("info", titleId);
          });
          return;
        }

        setIsTransitioning(true);

        setDialogStack((prev) => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              isOpen: false,
            };
          }
          return updated;
        });

        setTimeout(() => {
          setDialogStack((prev) => [...prev, infoLayer]);
          finishTransition();
          clearInFlightIf("info", titleId);
        }, DIALOG_STACK_PUSH_MS);
      } else {
        setDialogStack([infoLayer]);
        clearInFlightIf("info", titleId);
      }
    },
    [
      clearInFlightIf,
      dialogStack,
      finishTransition,
      isTransitioning,
      queryClient,
      replaceDialog,
    ],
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
      if (
        isDuplicateDialogOpen({
          kind: "cast",
          id: castId,
          stack: dialogStack,
          inFlight: inFlightDialogOpenRef.current,
        })
      ) {
        return;
      }

      if (isTransitioning && !fromQueue) {
        transitionQueueRef.current.enqueue(() =>
          openCastDialog(castId, castName, backdropUrl, zIndex, options, true),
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

      if (dialogStack.length > 0) {
        setIsTransitioning(true);

        setDialogStack((prev) => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              isOpen: false,
            };
          }
          return updated;
        });

        setTimeout(() => {
          setDialogStack((prev) => [...prev, castLayer]);
          finishTransition();
          clearInFlightIf("cast", castId);
        }, DIALOG_STACK_PUSH_MS);
      } else {
        setDialogStack([castLayer]);
        clearInFlightIf("cast", castId);
      }
    },
    [clearInFlightIf, dialogStack, finishTransition, isTransitioning, queryClient],
  );

  const goBack = useCallback(() => {
    if (isTransitioning || dialogStack.length === 0) return;

    setIsTransitioning(true);

    setDialogStack((prev) => {
      const updated = [...prev];
      if (updated.length > 0) {
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          isOpen: false,
        };
      }
      return updated;
    });

    setTimeout(() => {
      setDialogStack((prev) => {
        const updated = prev.slice(0, -1);
        if (updated.length > 0) {
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            isOpen: true,
          };
        }
        return updated;
      });
      finishTransition();
    }, DIALOG_LAYER_TRANSITION_MS);
  }, [dialogStack.length, finishTransition, isTransitioning]);

  const closeDialog = useCallback(() => {
    if (isTransitioning) {
      transitionQueueRef.current.enqueue(() => closeDialog());
      return;
    }

    setIsTransitioning(true);

    setDialogStack((prev) => {
      const updated = [...prev];
      if (updated.length > 0) {
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          isOpen: false,
        };
      }
      return updated;
    });

    setTimeout(() => {
      setDialogStack([]);
      inFlightDialogOpenRef.current = null;
      finishTransition();
    }, DIALOG_LAYER_TRANSITION_MS);
  }, [finishTransition, isTransitioning]);

  const hasBackNavigation = dialogStack.length > 1;

  const openInfoDialogRef = useRef(openInfoDialog);
  openInfoDialogRef.current = openInfoDialog;
  const openCastDialogRef = useRef(openCastDialog);
  openCastDialogRef.current = openCastDialog;
  const openExploreDialogRef = useRef(openExploreDialog);
  openExploreDialogRef.current = openExploreDialog;
  const openSearchExploreDialogRef = useRef(openSearchExploreDialog);
  openSearchExploreDialogRef.current = openSearchExploreDialog;

  useEffect(() => {
    if (pathname === "/watch") {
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
    transitionQueueRef.current.clear();
    inFlightDialogOpenRef.current = null;
    setDialogStack([]);
    setIsTransitioning(false);
  }, []);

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