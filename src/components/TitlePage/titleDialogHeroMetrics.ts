/** Shared hero block height for `DialogVideoSection` and title dialog loading state. */
export const TITLE_DIALOG_HERO_CLASS =
  "relative h-[35vh] sm:h-[40vh] md:h-[50vh] lg:h-[55vh] w-full overflow-hidden bg-zinc-900 -mb-px";

/** Extra space before the dialog panel edge when scrolling to the bottom. */
export const DIALOG_CONTENT_BOTTOM_PAD = "pb-10 sm:pb-12 md:pb-14";

/** Inner padding for content below the hero (`DialogBanner`). */
export const TITLE_DIALOG_BODY_CLASS =
  `relative -mt-px bg-zinc-900 px-4 pt-4 sm:pt-6 md:px-16 md:pt-8 ${DIALOG_CONTENT_BOTTOM_PAD}`;

/** Inner padding for cast profile content below the hero. */
export const CAST_DIALOG_BODY_CLASS =
  `px-4 md:px-16 pt-8 ${DIALOG_CONTENT_BOTTOM_PAD}`;