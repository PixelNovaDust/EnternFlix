/**
 * Tuned for small card thumbnails — balances sharpness and bytes.
 * Values must appear in `REQUIRED_IMAGE_QUALITIES` (next.config.env.js `images.qualities`).
 */
export const IMAGE_QUALITY = {
  POSTER_CARD: 90,
  POSTER_GRID: 90,
  /** Pornstars grid cards — phones only; md+ uses POSTER_CARD (90) */
  PERSON_PROFILE_CARD: 85,
  /** Cast dialog hero */
  PERSON_DIALOG_HERO: 90,
  BANNER_BACKDROP: 90,
  DEFAULT: 90,
} as const;

export const IMAGE_SIZES = {
  HERO_BACKDROP: "100vw",
  CARD_BACKDROP:
    "(max-width: 640px) 150px, (max-width: 1024px) 180px, 200px",
  PERSON_PROFILE:
    "(max-width: 640px) 46vw, (max-width: 768px) 30vw, (max-width: 1024px) 22vw, (max-width: 1280px) 18vw, (max-width: 1536px) 15vw, 200px",
} as const;