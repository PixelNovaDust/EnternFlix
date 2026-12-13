"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { DynamicDialogRenderer as DialogRenderer } from "@/utils/dynamicImports";
import type { Movie } from "@/types/movie";
import type { DialogState } from "@/hooks/ui/useDialogManager";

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
  openInfoDialog: (titleId: string, zIndex?: number) => void;
  openCastDialog: (
    castId: string,
    castName: string,
    backdropUrl?: string,
    zIndex?: number,
  ) => void;
  replaceDialog: (newDialog: DialogState, onComplete?: () => void) => void;
  goBack: () => void;
  closeDialog: () => void;
  dismissAllDialogs: () => void;
}

const DialogContext = createContext<DialogManagerValue | null>(null);

const emptyDialogState: DialogState = {
  type: null,
  isOpen: false,
  title: "",
  movies: [],
};

/** Prevents re-opening the title dialog from `?title=` after the initial consume (e.g. on close). */
let hasConsumedInitialTitleParam = false;

export function resetDialogRestorationGuard(): void {
  hasConsumedInitialTitleParam = false;
}

function useDialogManagerState(): DialogManagerValue {
  const [dialogStack, setDialogStack] = useState<DialogState[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const syncDialogQueryParam = useCallback(
    (param: "title" | "cast" | null, value?: string) => {
      if (typeof window === "undefined") return;

      const url = new URL(window.location.href);
      url.searchParams.delete("title");
      url.searchParams.delete("cast");

      if (param === "title" && value) {
        url.searchParams.set("title", value);
      } else if (param === "cast" && value) {
        url.searchParams.set("cast", value);
      }

      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(window.history.state, "", nextUrl);
    },
    [],
  );

  const currentDialog = dialogStack[dialogStack.length - 1] || emptyDialogState;

  useEffect(() => {
    if (dialogStack.length === 0) {
      syncDialogQueryParam(null);
      return;
    }

    const topDialog = dialogStack[dialogStack.length - 1];
    if (!topDialog?.isOpen) {
      return;
    }

    if (topDialog.type === "info" && topDialog.titleId) {
      syncDialogQueryParam("title", topDialog.titleId);
      return;
    }

    if (topDialog.type === "cast" && topDialog.castId) {
      syncDialogQueryParam("cast", topDialog.castId);
      return;
    }

    syncDialogQueryParam(null);
  }, [dialogStack, syncDialogQueryParam]);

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

  const openInfoDialog = useCallback(
    (titleId: string, zIndex?: number) => {
      if (dialogStack.length > 0) {
        if (isTransitioning) return;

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
          setDialogStack((prev) => [
            ...prev,
            {
              type: "info",
              isOpen: true,
              title: "",
              movies: [],
              titleId,
              zIndex,
            },
          ]);
          setIsTransitioning(false);
        }, 550);
      } else {
        setDialogStack([
          {
            type: "info",
            isOpen: true,
            title: "",
            movies: [],
            titleId,
            zIndex,
          },
        ]);
      }
    },
    [dialogStack.length, isTransitioning],
  );

  const openCastDialog = useCallback(
    (
      castId: string,
      castName: string,
      backdropUrl?: string,
      zIndex?: number,
    ) => {
      if (dialogStack.length > 0) {
        if (isTransitioning) return;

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
          setDialogStack((prev) => [
            ...prev,
            {
              type: "cast",
              isOpen: true,
              title: castName,
              castId,
              castName,
              backdropUrl,
              movies: [],
              zIndex,
            },
          ]);
          setIsTransitioning(false);
        }, 550);
      } else {
        setDialogStack([
          {
            type: "cast",
            isOpen: true,
            title: castName,
            castId,
            castName,
            backdropUrl,
            movies: [],
            zIndex,
          },
        ]);
      }
    },
    [dialogStack.length, isTransitioning],
  );

  const replaceDialog = useCallback(
    (newDialog: DialogState, onComplete?: () => void) => {
      if (isTransitioning) return;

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
        setIsTransitioning(false);
        onComplete?.();
      }, 500);
    },
    [isTransitioning],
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
      setIsTransitioning(false);
    }, 500);
  }, [dialogStack.length, isTransitioning]);

  const closeDialog = useCallback(() => {
    if (isTransitioning) return;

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
      setIsTransitioning(false);
    }, 500);
  }, [isTransitioning]);

  const hasBackNavigation = dialogStack.length > 1;

  const openInfoDialogRef = useRef(openInfoDialog);
  openInfoDialogRef.current = openInfoDialog;

  useEffect(() => {
    if (pathname === "/watch") {
      setDialogStack((prev) => (prev.length === 0 ? prev : []));
      setIsTransitioning(false);
      return;
    }
  }, [pathname]);

  useEffect(() => {
    if (hasConsumedInitialTitleParam) return;
    if (pathname === "/watch") return;
    const titleParam = searchParams.get("title");
    if (!titleParam) return;
    hasConsumedInitialTitleParam = true;
    openInfoDialogRef.current(titleParam);
  }, [searchParams, pathname]);

  const dismissAllDialogs = useCallback(() => {
    setDialogStack([]);
    setIsTransitioning(false);
  }, []);

  return {
    dialogState: currentDialog,
    dialogStack,
    hasBackNavigation,
    isTransitioning,
    openExploreDialog,
    openInfoDialog,
    openCastDialog,
    replaceDialog,
    goBack,
    closeDialog,
    dismissAllDialogs,
  };
}

export function DialogProvider({ children }: { children: ReactNode }) {
  const manager = useDialogManagerState();
  const {
    dialogStack,
    hasBackNavigation,
    openInfoDialog,
    openCastDialog,
    goBack,
    closeDialog,
  } = manager;

  const handleTitleOpen = useCallback(
    (movieId: number | string) => {
      openInfoDialog(movieId.toString(), 10000);
    },
    [openInfoDialog],
  );

  return (
    <DialogContext.Provider value={manager}>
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
    </DialogContext.Provider>
  );
}

export function useDialogManager(): DialogManagerValue {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error("useDialogManager must be used within DialogProvider");
  }
  return context;
}