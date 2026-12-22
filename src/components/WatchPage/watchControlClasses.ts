/** Shared responsive sizing for watch playback chrome. */
export const WATCH_CONTROL_ICON_CLASS =
  "[&>svg]:h-6 [&>svg]:w-6 sm:[&>svg]:h-8 sm:[&>svg]:w-8 md:[&>svg]:h-9 md:[&>svg]:w-9 lg:[&>svg]:h-10 lg:[&>svg]:w-10";

export const WATCH_CONTROL_HIT_CLASS =
  "rounded-full p-1 sm:p-1.5 md:p-2";

export const WATCH_GEAR_BTN_CLASS = `text-white transition-transform duration-200 ease-in-out hover:scale-110 ${WATCH_CONTROL_HIT_CLASS} ${WATCH_CONTROL_ICON_CLASS}`;

export const WATCH_SUBTITLE_BTN_CLASS = `m-0 rounded-full border-0 leading-none transition-transform duration-200 ease-in-out hover:scale-110 [&>svg]:m-0 [&>svg]:block ${WATCH_CONTROL_HIT_CLASS} ${WATCH_CONTROL_ICON_CLASS}`;

export const WATCH_HEADER_BTN_CLASS = `cursor-pointer text-white transition-transform duration-200 ease-in-out hover:scale-110 ${WATCH_CONTROL_HIT_CLASS} ${WATCH_CONTROL_ICON_CLASS}`;