import { useEffect, useRef, useState } from "react";

const DEFAULT_IDLE_TIMEOUT_MS = 3000;

/**
 * Delays preview video wiring until the main thread is idle (or a timeout),
 * so hero posters and discover rows can paint first.
 */
export function useDeferredPreviewStart(
  enabled: boolean,
  idleTimeoutMs: number = DEFAULT_IDLE_TIMEOUT_MS,
  interactionReady: boolean = false,
): boolean {
  const [ready, setReady] = useState(false);
  const sessionLatchedRef = useRef(false);

  useEffect(() => {
    if (!enabled) {
      sessionLatchedRef.current = false;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset latched readiness when preview disabled
      setReady(false);
      return;
    }

    if (sessionLatchedRef.current) {
      setReady(true);
      return;
    }

    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      sessionLatchedRef.current = true;
      setReady(true);
    };

    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(start, { timeout: idleTimeoutMs });
      return () => {
        cancelled = true;
        cancelIdleCallback(id);
      };
    }

    const timer = setTimeout(start, Math.min(idleTimeoutMs, 1500));
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, idleTimeoutMs]);

  useEffect(() => {
    if (!enabled || !interactionReady) return;
    sessionLatchedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- latch preview readiness once user interacts
    setReady(true);
  }, [enabled, interactionReady]);

  if (!enabled) return false;
  return ready || interactionReady;
}