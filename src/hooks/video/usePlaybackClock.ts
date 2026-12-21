import { useEffect, useState, useSyncExternalStore } from "react";
import {
  createPlaybackClock,
  type PlaybackClock,
  type PlaybackClockSnapshot,
  PLAYBACK_CLOCK_UI_HZ,
} from "./playbackClock";

/** One clock per player surface; stable instance for the lifetime of the hook mount. */
export function usePlaybackClock(uiHz: number = PLAYBACK_CLOCK_UI_HZ): PlaybackClock {
  const [clock] = useState<PlaybackClock>(() => createPlaybackClock(uiHz));

  useEffect(() => () => clock.dispose(), [clock]);

  return clock;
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