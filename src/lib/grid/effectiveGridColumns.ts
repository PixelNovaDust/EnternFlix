/** Matches Tailwind breakpoints in `tailwind.config.js`. */
export type GridColumnPreset = number | "person";

export function getEffectiveColumnCount(
  viewportWidth: number,
  preset: GridColumnPreset,
): number {
  if (preset === "person") {
    if (viewportWidth >= 1536) return 7;
    if (viewportWidth >= 1280) return 6;
    if (viewportWidth >= 1024) return 5;
    if (viewportWidth >= 768) return 4;
    if (viewportWidth >= 640) return 3;
    return 2;
  }

  const cols = preset;
  if (cols <= 2) {
    return viewportWidth >= 640 ? 2 : 1;
  }
  if (cols === 3) {
    if (viewportWidth >= 768) return 3;
    if (viewportWidth >= 640) return 2;
    return 1;
  }
  if (cols === 4) {
    if (viewportWidth >= 1024) return 4;
    if (viewportWidth >= 768) return 3;
    if (viewportWidth >= 640) return 2;
    return 1;
  }
  if (cols === 5) {
    if (viewportWidth >= 1280) return 5;
    if (viewportWidth >= 1024) return 4;
    if (viewportWidth >= 768) return 3;
    if (viewportWidth >= 640) return 2;
    return 1;
  }
  if (cols >= 6) {
    if (viewportWidth >= 1280) return 6;
    if (viewportWidth >= 1024) return 4;
    if (viewportWidth >= 768) return 3;
    if (viewportWidth >= 640) return 2;
    return 1;
  }

  return Math.max(1, cols);
}

/** Vertical gap between grid rows (px), aligned with Tailwind `gap-y` on grids. */
export function getGridRowGapPx(viewportWidth: number): number {
  if (viewportWidth >= 1024) return 20;
  if (viewportWidth >= 640) return 16;
  return 12;
}

/** Matches `PERSON_ROW_GRID_CLASS` gap utilities in PersonGrid. */
export function getPersonGridGapPx(viewportWidth: number): {
  gapX: number;
  gapY: number;
} {
  if (viewportWidth >= 1024) return { gapX: 16, gapY: 16 };
  if (viewportWidth >= 768) return { gapX: 12, gapY: 16 };
  if (viewportWidth >= 640) return { gapX: 10, gapY: 14 };
  return { gapX: 8, gapY: 12 };
}

export function estimateGridRowHeightPx(options: {
  containerWidth: number;
  columnCount: number;
  aspectRatio: number;
  viewportWidth: number;
  columnPreset?: GridColumnPreset;
}): number {
  const {
    containerWidth,
    columnCount,
    aspectRatio,
    viewportWidth,
    columnPreset,
  } = options;
  const gaps =
    columnPreset === "person"
      ? getPersonGridGapPx(viewportWidth)
      : {
          gapX: viewportWidth >= 640 ? 12 : 8,
          gapY: getGridRowGapPx(viewportWidth),
        };
  const cellWidth =
    (containerWidth - gaps.gapX * Math.max(0, columnCount - 1)) /
    Math.max(1, columnCount);
  const cardHeight = cellWidth / aspectRatio;
  return cardHeight + gaps.gapY;
}