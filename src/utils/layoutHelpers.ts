export const getCardPositionClass = (
  index: number,
  itemsPerRow: number = 4,
): string => {
  const position = index % itemsPerRow;

  if (position === 0) return "left-0";
  if (position === itemsPerRow - 1) return "right-0";
  return "left-1/2 -translate-x-1/2";
};

export const getPositionClass = (isFirst: boolean, isLast: boolean): string => {
  if (isFirst) return "left-0";
  if (isLast) return "right-0";
  return "left-1/2 -translate-x-1/2";
};

export type MovieCardViewportPosition = "left" | "right" | "center";

/** Edge-aware hover expansion side for a card in the horizontal movie row. */
export function readMovieCardViewportPosition(
  rect: DOMRect,
  viewportWidth: number = typeof window !== "undefined"
    ? window.innerWidth
    : 1280,
): MovieCardViewportPosition {
  const leftThreshold = 120;
  const rightThreshold = viewportWidth - 120;

  if (rect.left <= leftThreshold) return "left";
  if (rect.right >= rightThreshold) return "right";
  return "center";
}

export type MovieCardHoverAnchor = "left" | "right" | "center";

/** Where the expanded hover card is anchored relative to the base thumbnail. */
export function getMovieCardHoverAnchor(options: {
  viewportPosition: "left" | "right" | "center";
  isFirst?: boolean;
  isLast?: boolean;
}): MovieCardHoverAnchor {
  const { viewportPosition, isFirst, isLast } = options;
  if (viewportPosition === "left" || isFirst) return "left";
  if (viewportPosition === "right" || isLast) return "right";
  return "center";
}

export function getMovieCardHoverPositionClass(
  anchor: MovieCardHoverAnchor,
): string {
  if (anchor === "left") return "left-0";
  if (anchor === "right") return "right-0";
  return "left-1/2 -translate-x-1/2";
}

const HOVER_VIEWPORT_GUTTER_PX = 20;

/** Keeps the scaled hover card inside the viewport (pairs with transform-origin on anchor side). */
export function computeMovieCardHoverNudgeX(
  cardRect: DOMRect,
  anchor: MovieCardHoverAnchor,
  overlayWidthPx: number,
  scale: number,
  gutterPx: number = HOVER_VIEWPORT_GUTTER_PX,
): number {
  if (typeof window === "undefined") return 0;

  const viewportWidth = window.innerWidth;
  const scaledWidth = overlayWidthPx * scale;

  if (anchor === "left") {
    return Math.max(0, gutterPx - cardRect.left);
  }

  if (anchor === "right") {
    const overflowRight = cardRect.right - (viewportWidth - gutterPx);
    return overflowRight > 0 ? -overflowRight : 0;
  }

  const centerX = cardRect.left + cardRect.width / 2;
  const half = scaledWidth / 2;
  const minCenter = gutterPx + half;
  const maxCenter = viewportWidth - gutterPx - half;

  if (centerX < minCenter) return minCenter - centerX;
  if (centerX > maxCenter) return maxCenter - centerX;
  return 0;
}

/** Matches `md:w-[380px]` hover overlay at md breakpoint (lg uses 420px). */
export function getMovieCardHoverOverlayWidthPx(): number {
  if (typeof window === "undefined") return 380;
  return window.matchMedia("(min-width: 1024px)").matches ? 420 : 380;
}
