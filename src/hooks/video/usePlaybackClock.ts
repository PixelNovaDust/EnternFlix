import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  createPlaybackClock,
  type PlaybackClock,
  type PlaybackClockSnapshot,
  PLAYBACK_CLOCK_UI_HZ,
} from "./playbackClock";

/** One clock per player surface; stable instance for the lifetime of the hook mount. */
export function usePlaybackClock(uiHz: number = PLAYBACK_CLOCK_UI_HZ): PlaybackClock {
  const clockRef = useRef<PlaybackClock | null>(null);
  if (!clockRef.current) {
    clockRef.current = createPlaybackClock(uiHz);
  }

  useEffect(() => () => clockRef.current?.dispose(), []);

  return clockRef.current;
}

export function usePlaybackClockSnapshot(
  clock: PlaybackClock,
): PlaybackClockSnapshot {
  return useSyncExternalStore(
    clock.subscribe,
    clock.getSnapshot,
    clock.getServerSnapshot,
  );
}