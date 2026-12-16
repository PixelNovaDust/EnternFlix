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
      config._startMs = Date.now();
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
        const elapsed = Date.now() - cfg._startMs;
        if (elapsed > HTTP.SLOW_REQUEST_THRESHOLD_MS) {
          logger.warn(
            `[${apiName}] slow request ${elapsed}ms`,
            cfg.method?.toUpperCase(),
            cfg.url,
          );
        }
      }
      return response;
    },
    (error: AxiosError) => {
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
          logger.error(
            `[${apiName}] Something went wrong on our side. Please try again later.`,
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
