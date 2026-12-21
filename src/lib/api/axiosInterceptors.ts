import { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { logger } from "@/lib/logger/logger";
import { HTTP } from "@/constants/common";

declare module "axios" {
  interface AxiosRequestConfig {
    _suppressNetworkErrorLog?: boolean;
    /** Skip loud 5xx console errors for optional endpoints (e.g. social platforms). */
    _suppressServerErrorLog?: boolean;
  }
}

interface TimedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _startMs?: number;

  _suppressNetworkErrorLog?: boolean;
  _suppressServerErrorLog?: boolean;
}

export function configureRequestInterceptor(instance: AxiosInstance): void {
  instance.interceptors.request.use(
    (config: TimedAxiosRequestConfig) => {
      config._startMs = performance.now();
      return config;
    },
    (error: AxiosError) => {
      logger.error(
        "[axios] The request could not be completed. Please try again.",
      );
      return Promise.reject(error);
    },
  );
}

export function configureResponseInterceptor(
  instance: AxiosInstance,
  apiName: string = "API",
): void {
  instance.interceptors.response.use(
    (response) => {
      const cfg = response.config as TimedAxiosRequestConfig;
      if (cfg._startMs !== undefined) {
        const elapsed = performance.now() - cfg._startMs;
        if (elapsed > HTTP.SLOW_REQUEST_THRESHOLD_MS) {
          logger.warn(
            `[${apiName}] slow request ${Math.round(elapsed)}ms`,
            cfg.method?.toUpperCase(),
            cfg.url,
          );
        }
      }
      return response;
    },
    (error: AxiosError) => {
      if (error.code === "ERR_CANCELED") {
        return Promise.reject(error);
      }
      const cfg = error.config as TimedAxiosRequestConfig | undefined;
      const status = error.response?.status;
      if (status && status >= 500) {
        if (cfg?._suppressServerErrorLog) {
          logger.debug(
            `[${apiName}] optional request failed`,
            status,
            cfg?.url,
          );
        } else {
          const elapsed =
            cfg?._startMs !== undefined
              ? `${Math.round(performance.now() - cfg._startMs)}ms`
              : undefined;
          logger.error(
            `[${apiName}] Server error ${status}`,
            cfg?.method?.toUpperCase(),
            cfg?.url,
            elapsed,
          );
        }
      } else if (status === 401 || status === 403) {
        logger.warn(`[${apiName}] auth error`, status, cfg?.url);
      } else if (status === 429) {
        logger.warn(`[${apiName}] rate limited`, cfg?.url);
      } else if (!error.response) {
        if (!cfg?._suppressNetworkErrorLog) {
          logger.error(
            `[${apiName}] Unable to reach the service. Please check your connection and try again.`,
          );
        }
      }
      return Promise.reject(error);
    },
  );
}
