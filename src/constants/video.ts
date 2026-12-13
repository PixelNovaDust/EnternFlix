export const VIDEO_CONTROLS = {
  SEEK_FORWARD: 10,
  SEEK_BACKWARD: 10,
  VOLUME_STEP: 0.1,
  CONTROLS_HIDE_DELAY: 3000,
  CONTROL_FEEDBACK_DURATION: 300,
} as const;

export const HLS_CONFIG = {
  ENABLE_WORKER: true,
  LOW_LATENCY_MODE: false,
  BACK_BUFFER_LENGTH: 90,
  MAX_BUFFER_LENGTH: 30,
  MAX_MAX_BUFFER_LENGTH: 120,
  /** Tolerate small gaps when seeking in VOD. */
  MAX_BUFFER_HOLE: 0.5,
} as const;

/** Smaller buffers for short muted previews (banner / hover / title dialog). */
export const PREVIEW_HLS_CONFIG = {
  enableWorker: HLS_CONFIG.ENABLE_WORKER,
  lowLatencyMode: false,
  backBufferLength: 8,
  maxBufferLength: 20,
  maxMaxBufferLength: 30,
  /** Prefetch can request the start segment twice (prefetch + normal load). */
  startFragPrefetch: false,
} as const;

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
