import { isNetworkError } from "@/utils/errorHelpers";

export class HttpResponseError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "HttpResponseError";
    this.status = status;
  }
}

type AxiosLikeError = {
  response?: { status?: number; statusText?: string };
  message?: string;
};

export function getHttpErrorStatus(error: unknown): number | undefined {
  if (error instanceof HttpResponseError) {
    return error.status;
  }

  if (typeof error === "object" && error !== null && "response" in error) {
    const status = (error as AxiosLikeError).response?.status;
    return typeof status === "number" ? status : undefined;
  }

  return undefined;
}

export function isHttpResponseFailure(error: unknown): boolean {
  return getHttpErrorStatus(error) !== undefined;
}

/** Failures that should surface the full-screen API error page. */
export function shouldShowApiErrorPage(error: unknown): boolean {
  if (isHttpResponseFailure(error)) return true;
  return isNetworkError(error);
}

export function toHttpResponseError(error: unknown): HttpResponseError {
  if (error instanceof HttpResponseError) {
    return error;
  }

  const status = getHttpErrorStatus(error);
  if (status !== undefined) {
    return new HttpResponseError(`Request failed with status ${status}`, status);
  }

  if (error instanceof Error) {
    return new HttpResponseError(error.message);
  }

  return new HttpResponseError("Request failed");
}