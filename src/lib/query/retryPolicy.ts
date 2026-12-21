import { getHttpErrorStatus } from "@/lib/api/httpError";

export const MAX_RETRIES = 2;
export const MAX_BACKOFF_MS = 4000;

type MaybeAxiosLikeError = {
  response?: { status?: number };
};

export function getRetryErrorStatus(error: unknown): number | undefined {
  const httpStatus = getHttpErrorStatus(error);
  if (typeof httpStatus === "number") return httpStatus;
  const status = (error as MaybeAxiosLikeError | null | undefined)?.response
    ?.status;
  return typeof status === "number" ? status : undefined;
}

export function shouldRetryQuery(
  failureCount: number,
  error: unknown,
  maxRetries: number = MAX_RETRIES,
): boolean {
  const status = getRetryErrorStatus(error);
  if (typeof status === "number" && status >= 400 && status < 500) {
    return false;
  }
  // Timeouts / offline / deterministic missing-data errors — fail fast.
  if (status === undefined) {
    return false;
  }
  return failureCount < maxRetries;
}

export function retryDelay(attemptIndex: number): number {
  const exp = Math.min(1000 * 2 ** attemptIndex, MAX_BACKOFF_MS);
  // Equal jitter prevents synchronized retry storms across clients.
  const half = exp / 2;
  return Math.round(half + Math.random() * half);
}
