"use client";

import { memo } from "react";
import type { PlaybackClock } from "@/hooks/video/playbackClock";
import { usePlaybackClockSnapshot } from "@/hooks/video/usePlaybackClock";
import PlaybackControls from "./PlaybackControls";
import type { ComponentProps } from "react";

type PlaybackControlsProps = ComponentProps<typeof PlaybackControls>;

export type WatchTimedPlaybackControlsProps = Omit<
  PlaybackControlsProps,
  "currentTime" | "duration" | "bufferedPercent"
> & {
  clock: PlaybackClock;
};

function WatchTimedPlaybackControls({
  clock,
  ...controls
}: WatchTimedPlaybackControlsProps) {
  const { currentTime, duration, bufferedRatio } =
    usePlaybackClockSnapshot(clock);

  return (
    <PlaybackControls
      {...controls}
      currentTime={currentTime}
      duration={duration}
      bufferedPercent={bufferedRatio * 100}
    />
  );
}

export default memo(WatchTimedPlaybackControls);