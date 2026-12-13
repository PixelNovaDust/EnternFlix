/** play() rejected when pause() or src change interrupts autoplay (benign). */
export function isBenignPlayError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = (error as { name?: string }).name;
  return name === "AbortError" || name === "NotAllowedError";
}

export function safePlay(video: HTMLVideoElement): Promise<void> {
  let pending: Promise<void>;
  try {
    pending = video.play();
  } catch (error) {
    if (isBenignPlayError(error)) return Promise.resolve();
    return Promise.reject(error);
  }
  if (pending === undefined) return Promise.resolve();
  return pending.catch((error) => {
    if (isBenignPlayError(error)) return;
    throw error;
  });
}

export function runAfterPlaySettles(
  pendingPlay: Promise<void> | null | undefined,
  action: () => void,
): void {
  if (pendingPlay) {
    void pendingPlay.finally(action);
    return;
  }
  action();
}

export function isNonRetryableHlsHttpStatus(status?: number): boolean {
  if (status === undefined || status === 0) return false;
  return status === 404 || status === 403 || status === 410 || status === 502;
}

export function hlsStreamUnavailableMessage(httpStatus?: number): string {
  if (httpStatus === 404) {
    return "Video quality files are missing on the CDN (404). The publish pipeline may be incomplete.";
  }
  if (httpStatus === 502) {
    return "Video files are temporarily unavailable on the CDN (502).";
  }
  return "Network error - failed to load video";
}