/** UI refresh rate for progress/time readouts ( Hz ). */
export const PLAYBACK_CLOCK_UI_HZ = 10;

export type PlaybackClockSnapshot = {
  readonly currentTime: number;
  readonly duration: number;
  readonly bufferedRatio: number;
  readonly revision: number;
};

const INITIAL_SNAPSHOT: PlaybackClockSnapshot = {
  currentTime: 0,
  duration: 0,
  bufferedRatio: 0,
  revision: 0,
};

export type PlaybackClock = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => PlaybackClockSnapshot;
  getServerSnapshot: () => PlaybackClockSnapshot;
  setCurrentTime: (time: number, options?: { immediate?: boolean }) => void;
  setDuration: (duration: number, options?: { immediate?: boolean }) => void;
  setBufferedRatio: (ratio: number, options?: { immediate?: boolean }) => void;
  reset: () => void;
  dispose: () => void;
};

export function createPlaybackClock(
  uiHz: number = PLAYBACK_CLOCK_UI_HZ,
): PlaybackClock {
  let snapshot: PlaybackClockSnapshot = INITIAL_SNAPSHOT;
  const listeners = new Set<() => void>();
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let lastEmitMs = 0;
  const minIntervalMs = 1000 / Math.max(1, uiHz);

  const clearScheduled = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  const emit = () => {
    lastEmitMs = performance.now();
    snapshot = { ...snapshot, revision: snapshot.revision + 1 };
    listeners.forEach((listener) => listener());
  };

  const scheduleEmit = (immediate?: boolean) => {
    if (immediate) {
      clearScheduled();
      emit();
      return;
    }

    const elapsed = performance.now() - lastEmitMs;
    if (elapsed >= minIntervalMs) {
      clearScheduled();
      emit();
      return;
    }

    if (timerId !== null) return;
    timerId = setTimeout(() => {
      timerId = null;
      emit();
    }, Math.max(0, minIntervalMs - elapsed));
  };

  const patch = (
    partial: Partial<
      Pick<PlaybackClockSnapshot, "currentTime" | "duration" | "bufferedRatio">
    >,
    options?: { immediate?: boolean },
  ) => {
    const next = { ...snapshot, ...partial };
    if (
      next.currentTime === snapshot.currentTime &&
      next.duration === snapshot.duration &&
      next.bufferedRatio === snapshot.bufferedRatio
    ) {
      return;
    }
    snapshot = next;
    scheduleEmit(options?.immediate);
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () => INITIAL_SNAPSHOT,
    setCurrentTime(time, options) {
      if (!Number.isFinite(time)) return;
      patch({ currentTime: Math.max(0, time) }, options);
    },
    setDuration(duration, options) {
      if (!Number.isFinite(duration)) return;
      patch({ duration: Math.max(0, duration) }, options);
    },
    setBufferedRatio(bufferedRatio, options) {
      if (!Number.isFinite(bufferedRatio)) return;
      patch(
        { bufferedRatio: Math.max(0, Math.min(1, bufferedRatio)) },
        options,
      );
    },
    reset() {
      snapshot = INITIAL_SNAPSHOT;
      lastEmitMs = 0;
      clearScheduled();
      emit();
    },
    dispose() {
      clearScheduled();
      listeners.clear();
    },
  };
}