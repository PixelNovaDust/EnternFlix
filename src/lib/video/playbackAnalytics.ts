import { logger } from "@/lib/logger/logger";

export type PlaybackAnalyticsEvent =
  | "session_start"
  | "manifest_ready"
  | "time_to_first_frame"
  | "level_switched"
  | "rebuffer_start"
  | "refine_start"
  | "refine_complete"
  | "refine_skipped";

export interface PlaybackAnalyticsContext {
  contentId: string;
  contentType: string;
}

export function logPlaybackAnalytics(
  event: PlaybackAnalyticsEvent,
  context: PlaybackAnalyticsContext,
  details?: Record<string, unknown>,
): void {
  logger.info("[playback]", {
    event,
    contentId: context.contentId,
    contentType: context.contentType,
    ...details,
  });
}