import type {
  HlsConfig,
  LoaderCallbacks,
  LoaderConfiguration,
  LoaderContext,
} from "hls.js";
import { HLS_CONFIG, PREVIEW_HLS_CONFIG } from "@/constants/video";
import { readStoredBandwidthEstimate } from "@/lib/video/abrSession";
import {
  maybeProxyCdnMediaUrl,
  shouldProxyCdnHlsInBrowser,
} from "@/utils/videoHelpers";

type BaseLoaderConstructor = HlsConfig["loader"];

/**
 * Wraps the active hls.js loader (XhrLoader by default in hls.js 1.6.x) so
 * NEXT_PUBLIC_PROXY_CDN_MEDIA rewrites playlist/segment/key URLs regardless of
 * whether FetchLoader (`progressive: true`) or XhrLoader is used.
 */
function createCdnProxyLoader(
  BaseLoader: BaseLoaderConstructor,
): BaseLoaderConstructor {
  return class CdnProxyLoader extends BaseLoader {
    override load(
      context: LoaderContext,
      loaderConfig: LoaderConfiguration,
      callbacks: LoaderCallbacks<LoaderContext>,
    ): void {
      const proxiedUrl = maybeProxyCdnMediaUrl(context.url);
      if (proxiedUrl !== context.url) {
        super.load({ ...context, url: proxiedUrl }, loaderConfig, callbacks);
        return;
      }
      super.load(context, loaderConfig, callbacks);
    }
  };
}

function withCdnProxyLoader(
  config: Partial<HlsConfig>,
  baseLoader?: BaseLoaderConstructor,
): Partial<HlsConfig> {
  if (!shouldProxyCdnHlsInBrowser(".m3u8") || !baseLoader) {
    return config;
  }

  return {
    ...config,
    loader: createCdnProxyLoader(baseLoader),
  };
}

export function createPreviewHlsConfig(
  baseLoader?: BaseLoaderConstructor,
): Partial<HlsConfig> {
  return withCdnProxyLoader(PREVIEW_HLS_CONFIG, baseLoader);
}

export function createWatchHlsConfig(
  baseLoader?: BaseLoaderConstructor,
): Partial<HlsConfig> {
  const storedBps = readStoredBandwidthEstimate();
  return withCdnProxyLoader(
    {
      enableWorker: HLS_CONFIG.ENABLE_WORKER,
      lowLatencyMode: HLS_CONFIG.LOW_LATENCY_MODE,
      backBufferLength: HLS_CONFIG.BACK_BUFFER_LENGTH,
      maxBufferLength: HLS_CONFIG.MAX_BUFFER_LENGTH,
      maxMaxBufferLength: HLS_CONFIG.MAX_MAX_BUFFER_LENGTH,
      maxBufferHole: HLS_CONFIG.MAX_BUFFER_HOLE,
      capLevelToPlayerSize: true,
      startFragPrefetch: true,
      startLevel: HLS_CONFIG.START_LEVEL,
      testBandwidth: HLS_CONFIG.TEST_BANDWIDTH,
      abrEwmaDefaultEstimate:
        storedBps ?? HLS_CONFIG.ABR_EWMA_DEFAULT_ESTIMATE,
      maxLoadingDelay: HLS_CONFIG.MAX_LOADING_DELAY,
      maxStarvationDelay: HLS_CONFIG.MAX_STARVATION_DELAY,
      abrBandWidthFactor: HLS_CONFIG.ABR_BANDWIDTH_FACTOR,
      abrBandWidthUpFactor: storedBps
        ? 0.78
        : HLS_CONFIG.ABR_BANDWIDTH_UP_FACTOR,
    },
    baseLoader,
  );
}