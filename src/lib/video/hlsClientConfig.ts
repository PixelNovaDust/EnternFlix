import type { HlsConfig } from "hls.js";
import { HLS_CONFIG, PREVIEW_HLS_CONFIG } from "@/constants/video";
import { readStoredBandwidthEstimate } from "@/lib/video/abrSession";
import {
  maybeProxyCdnMediaUrl,
  shouldProxyCdnHlsInBrowser,
} from "@/utils/videoHelpers";

function withCdnProxyFetchSetup(config: Partial<HlsConfig>): Partial<HlsConfig> {
  if (!shouldProxyCdnHlsInBrowser(".m3u8")) {
    return config;
  }

  return {
    ...config,
    fetchSetup(context, initParams) {
      const proxied = maybeProxyCdnMediaUrl(context.url);
      return new Request(proxied, initParams);
    },
  };
}

export function createPreviewHlsConfig(): Partial<HlsConfig> {
  return withCdnProxyFetchSetup(PREVIEW_HLS_CONFIG);
}

export function createWatchHlsConfig(): Partial<HlsConfig> {
  const storedBps = readStoredBandwidthEstimate();
  return withCdnProxyFetchSetup({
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
  });
}