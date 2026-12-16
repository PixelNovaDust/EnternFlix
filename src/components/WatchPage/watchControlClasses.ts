/** Shared responsive sizing for watch playback chrome (≤1023px = phone/tablet watch). */
export const WATCH_CONTROL_ICON_CLASS =
  "[&>svg]:h-5 [&>svg]:w-5 sm:[&>svg]:h-7 sm:[&>svg]:w-7 md:[&>svg]:h-8 md:[&>svg]:w-8 lg:[&>svg]:h-9 lg:[&>svg]:w-9";

export const WATCH_GEAR_BTN_CLASS = `text-white transition-transform duration-200 ease-in-out hover:scale-110 rounded-full p-0.5 sm:p-1 ${WATCH_CONTROL_ICON_CLASS}`;

export const WATCH_SUBTITLE_BTN_CLASS = `m-0 rounded-full border-0 p-0.5 sm:p-1 leading-none transition-transform duration-200 ease-in-out hover:scale-110 [&>svg]:m-0 [&>svg]:block ${WATCH_CONTROL_ICON_CLASS}`;

export const WATCH_HEADER_BTN_CLASS = `cursor-pointer rounded-full p-0.5 text-white transition-transform duration-200 ease-in-out hover:scale-110 sm:p-1 ${WATCH_CONTROL_ICON_CLASS}`;