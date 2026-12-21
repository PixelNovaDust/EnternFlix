/**
 * Tuned for visual sharpness vs. transfer size.
 * Values must appear in `REQUIRED_IMAGE_QUALITIES` (next.config.env.js `images.qualities`).
 */
export const IMAGE_QUALITY = {
  POSTER_CARD: 90,
  POSTER_GRID: 90,
  /** Pornstars grid cards */
  PERSON_PROFILE_CARD: 85,
  /** Cast dialog hero (legacy default) */
  PERSON_DIALOG_HERO: 90,
  BANNER_BACKDROP: 90,
  DEFAULT: 90,
  /** Responsive hero compression tiers (resolution/DPR handled by srcset + sizes). */
  HERO_MOBILE: 75,
  HERO_TABLET: 82,
  HERO_DESKTOP: 90,
  HERO_LARGE_DESKTOP: 95,
} as const;

export const HERO_QUALITY_TIERS = {
  mobile: IMAGE_QUALITY.HERO_MOBILE,
  tablet: IMAGE_QUALITY.HERO_TABLET,
  desktop: IMAGE_QUALITY.HERO_DESKTOP,
  largeDesktop: IMAGE_QUALITY.HERO_LARGE_DESKTOP,
} as const;

export const IMAGE_SIZES = {
  HERO_BACKDROP: "100vw",
  /** Matches `InfoDialog` (`w-[95vw] sm:w-[90vw] md:w-[85vw] lg:w-[75vw] max-w-[1000px]`). */
  DIALOG_BANNER_HERO:
    "(max-width: 639px) 95vw, (max-width: 767px) 90vw, (max-width: 1023px) 85vw, (max-width: 1333px) 75vw, 1000px",
  /** Matches `CastDialog` (`w-[95vw] sm:w-[90vw] md:w-[85vw] lg:w-[75vw] max-w-[1200px]`). */
  CAST_DIALOG_HERO:
    "(max-width: 639px) 95vw, (max-width: 767px) 90vw, (max-width: 1023px) 85vw, (max-width: 1600px) 75vw, 1200px",
  CARD_BACKDROP:
    "(max-width: 640px) 150px, (max-width: 1024px) 180px, 200px",
  PERSON_PROFILE:
    "(max-width: 640px) 46vw, (max-width: 768px) 30vw, (max-width: 1024px) 22vw, (max-width: 1280px) 18vw, (max-width: 1536px) 15vw, 200px",
} as const;