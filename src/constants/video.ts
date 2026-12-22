export const VIDEO_CONTROLS = {
  SEEK_FORWARD: 10,
  SEEK_BACKWARD: 10,
  /** Double-tap seek on touch devices (left/right edge zones of the player). */
  DOUBLE_TAP_SEEK_SECONDS: 10,
  DOUBLE_TAP_MAX_INTERVAL_MS: 300,
  DOUBLE_TAP_EDGE_ZONE_FRACTION: 0.25,
  VOLUME_STEP: 0.1,
  CONTROLS_HIDE_DELAY: 3000,
  CONTROL_FEEDBACK_DURATION: 300,
} as const;

export const HLS_CONFIG = {
  ENABLE_WORKER: true,
  LOW_LATENCY_MODE: false,
  BACK_BUFFER_LENGTH: 60,
  /** Smaller target buffer = faster first frame; ABR still ramps quality with bandwidth. */
  MAX_BUFFER_LENGTH: 22,
  MAX_MAX_BUFFER_LENGTH: 90,
  /** Tolerate small gaps when seeking in VOD. */
  MAX_BUFFER_HOLE: 0.5,
  /** hls.js: -1 = pick start level from bandwidth (not manifest top rung). */
  START_LEVEL: -1,
  TEST_BANDWIDTH: true,
  /** Conservative first guess (bps) so playback starts on a lower rung on slow links. */
  ABR_EWMA_DEFAULT_ESTIMATE: 900_000,
  MAX_LOADING_DELAY: 4,
  MAX_STARVATION_DELAY: 4,
  ABR_BANDWIDTH_FACTOR: 0.9,
  ABR_BANDWIDTH_UP_FACTOR: 0.72,
} as const;

/** Smaller buffers for short muted previews (banner / hover / title dialog). */
export const PREVIEW_HLS_CONFIG = {
  enableWorker: HLS_CONFIG.ENABLE_WORKER,
  lowLatencyMode: false,
  backBufferLength: 8,
  maxBufferLength: 16,
  maxMaxBufferLength: 28,
  maxBufferHole: HLS_CONFIG.MAX_BUFFER_HOLE,
  /** Start on the lowest rung, then ABR can step up smoothly. */
  startLevel: 0,
  startFragPrefetch: true,
  capLevelToPlayerSize: true,
} as const;

/** Backdrop → preview video crossfade (banner, card hover, title dialog). */
export const PREVIEW_VIDEO_CROSSFADE_CLASS =
  "transition-opacity duration-500 ease-out";

export const KEYBOARD_SHORTCUTS = {
  PLAY_PAUSE: " ",
  SEEK_FORWARD: "ArrowRight",
  SEEK_BACKWARD: "ArrowLeft",
  VOLUME_UP: "ArrowUp",
  VOLUME_DOWN: "ArrowDown",
  FULLSCREEN: "f",
  ESCAPE: "Escape",
  MUTE: "m",
} as const;
