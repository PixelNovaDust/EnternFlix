"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { usePathname, useRouter } from "next/navigation";

export type NavigateWithTransitionOptions = {
  /** Default 500ms; use 0 for watch/play navigation. */
  delayMs?: number;
};

interface TransitionContextType {
  isTransitioning: boolean;
  navigateWithTransition: (
    url: string,
    onBeforeTransition?: () => void,
    options?: NavigateWithTransitionOptions,
  ) => void;
}

const TransitionContext = createContext<TransitionContextType | undefined>(
  undefined,
);

function pathnameFromAppUrl(url: string): string {
  if (url.startsWith("/")) {
    const queryIndex = url.indexOf("?");
    return queryIndex === -1 ? url : url.slice(0, queryIndex);
  }
  return new URL(url).pathname;
}

export function TransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const isNavigatingRef = useRef(false);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPathRef = useRef<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isTransitioning) {
      document.body.classList.add("transitioning");
    } else {
      document.body.classList.remove("transitioning");
    }
  }, [isTransitioning]);

  const clearNavigationTimers = useCallback(() => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  const finishTransition = useCallback(() => {
    pendingPathRef.current = null;
    clearNavigationTimers();
    setIsTransitioning(false);
    isNavigatingRef.current = false;
  }, [clearNavigationTimers]);

  const navigateWithTransition = useCallback(
    (
      url: string,
      onBeforeTransition?: () => void,
      options?: NavigateWithTransitionOptions,
    ) => {
      clearNavigationTimers();
      isNavigatingRef.current = true;
      pendingPathRef.current = pathnameFromAppUrl(url);

      if (onBeforeTransition) {
        onBeforeTransition();
      }

      const delayMs = options?.delayMs ?? 500;
      if (delayMs <= 0) {
        router.push(url);
        settleTimerRef.current = setTimeout(() => {
          finishTransition();
        }, 8000);
        return;
      }

      setIsTransitioning(true);

      transitionTimerRef.current = setTimeout(() => {
        router.push(url);
        settleTimerRef.current = setTimeout(() => {
          finishTransition();
        }, 8000);
      }, delayMs);
    },
    [router, finishTransition, clearNavigationTimers],
  );

  useEffect(() => {
    const pendingPath = pendingPathRef.current;
    if (!pendingPath || !isNavigatingRef.current) return;
    if (pathname !== pendingPath) return;

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    settleTimerRef.current = setTimeout(() => {
      finishTransition();
    }, 80);
  }, [pathname, finishTransition]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
      if (settleTimerRef.current) {
        clearTimeout(settleTimerRef.current);
      }
      isNavigatingRef.current = false;
      pendingPathRef.current = null;
    };
  }, []);

  return (
    <TransitionContext.Provider
      value={{ isTransitioning, navigateWithTransition }}
    >
      <div
        className={`transition-opacity duration-500 ${
          isTransitioning ? "opacity-0" : "opacity-100"
        }`}
      >
        {children}
      </div>

      <div
        className={`fixed inset-0 bg-black z-[99999] pointer-events-none transition-opacity duration-500 ${
          isTransitioning ? "opacity-100" : "opacity-0"
        }`}
      />
    </TransitionContext.Provider>
  );
}

export function useTransition() {
  const context = useContext(TransitionContext);
  if (context === undefined) {
    throw new Error("useTransition must be used within a TransitionProvider");
  }
  return context;
}
