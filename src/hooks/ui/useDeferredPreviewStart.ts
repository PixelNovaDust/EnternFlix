import { useEffect, useState } from "react";

const DEFAULT_IDLE_TIMEOUT_MS = 3000;

/**
 * Delays preview video wiring until the main thread is idle (or a timeout),
 * so hero posters and discover rows can paint first.
 */
export function useDeferredPreviewStart(
  enabled: boolean,
  idleTimeoutMs: number = DEFAULT_IDLE_TIMEOUT_MS,
): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let cancelled = false;
    const start = () => {
      if (!cancelled) setReady(true);
    };

    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(start, { timeout: idleTimeoutMs });
      return () => {
        cancelled = true;
        cancelIdleCallback(id);
        setReady(false);
      };
    }

    const timer = setTimeout(start, Math.min(idleTimeoutMs, 1500));
    return () => {
      cancelled = true;
      clearTimeout(timer);
      setReady(false);
    };
  }, [enabled, idleTimeoutMs]);

  return enabled && ready;
}