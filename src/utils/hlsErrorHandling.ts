import type { ErrorData, default as Hls } from "hls.js";
import {
  HLS_ERROR_DETAILS,
  HLS_ERROR_TYPES,
} from "@/lib/video/hlsConstants";
import { hlsStreamUnavailableMessage, isNonRetryableHlsHttpStatus } from "./videoPlayback";

type HlsInstance = InstanceType<typeof Hls>;

export type WatchHlsFatalErrorOutcome = "destroyed" | "recovered" | false;

/** Handles fatal HLS errors without killing playback on a single bad rung. */
export function handleWatchHlsFatalError(
  hls: HlsInstance,
  data: ErrorData,
  onError: (message: string) => void,
): WatchHlsFatalErrorOutcome {
  const httpStatus = data.response?.code;

  if (data.type === HLS_ERROR_TYPES.NETWORK_ERROR) {
    if (
      data.details === HLS_ERROR_DETAILS.LEVEL_LOAD_ERROR &&
      isNonRetryableHlsHttpStatus(httpStatus) &&
      typeof data.level === "number" &&
      hls.levels.length > 1
    ) {
      hls.removeLevel(data.level);
      hls.startLoad();
      return "recovered";
    }

    if (data.details === HLS_ERROR_DETAILS.MANIFEST_LOAD_ERROR) {
      onError(hlsStreamUnavailableMessage(httpStatus));
      hls.destroy();
      return "destroyed";
    }

    if (
      (data.details === HLS_ERROR_DETAILS.FRAG_LOAD_ERROR ||
        data.details === HLS_ERROR_DETAILS.LEVEL_LOAD_ERROR) &&
      isNonRetryableHlsHttpStatus(httpStatus)
    ) {
      onError(hlsStreamUnavailableMessage(httpStatus));
      hls.destroy();
      return "destroyed";
    }
  }

  return false;
}