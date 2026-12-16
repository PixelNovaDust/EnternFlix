/**
 * Coalesces dialog actions fired while `isTransitioning` (last intent wins).
 */
export function createDialogTransitionQueue() {
  let pending: (() => void) | null = null;

  return {
    enqueue(action: () => void) {
      pending = action;
    },
    flush() {
      const action = pending;
      pending = null;
      action?.();
    },
    clear() {
      pending = null;
    },
    hasPending() {
      return pending !== null;
    },
  };
}

export type DialogTransitionQueue = ReturnType<typeof createDialogTransitionQueue>;