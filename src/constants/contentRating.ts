export const CONTENT_RATINGS = [
  "ALL_AGES",
  "MATURE_16_PLUS",
  "ADULT_18_PLUS",
  "RESTRICTED_ADULT_21_PLUS",
] as const;

export type ContentRating = (typeof CONTENT_RATINGS)[number];

const LEGACY_RATING_MAP: Record<string, ContentRating> = {
  "18_PLUS": "ADULT_18_PLUS",
  "21_PLUS": "RESTRICTED_ADULT_21_PLUS",
};

export function normalizeContentRating(
  value?: string | null,
): ContentRating | undefined {
  if (!value?.trim()) return undefined;
  const upper = value.trim().toUpperCase();
  if (CONTENT_RATINGS.includes(upper as ContentRating)) {
    return upper as ContentRating;
  }
  return LEGACY_RATING_MAP[upper];
}

/** Short label for banners, badges, and metadata chips. */
export function formatContentRatingBadge(rating?: string | null): string | null {
  const normalized = normalizeContentRating(rating);
  if (!normalized) return null;

  switch (normalized) {
    case "ALL_AGES":
      return "U/A";
    case "MATURE_16_PLUS":
      return "U 16+";
    case "ADULT_18_PLUS":
      return "A 18+";
    case "RESTRICTED_ADULT_21_PLUS":
      return "A 21+";
    default:
      return null;
  }
}

/** Longer copy for title dialog “Maturity rating” section. */
export function getContentRatingDescription(rating?: string | null): string {
  const normalized = normalizeContentRating(rating);

  switch (normalized) {
    case "ALL_AGES":
      return "Suitable for all audiences";
    case "MATURE_16_PLUS":
      return "Suitable for persons aged 16 and above; parental guidance suggested for younger viewers";
    case "ADULT_18_PLUS":
      return "Suitable for persons aged 18 and above";
    case "RESTRICTED_ADULT_21_PLUS":
      return "Suitable for persons aged 21 and above";
    default:
      return "Viewing restrictions may apply";
  }
}