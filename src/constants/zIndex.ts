/**
 * Z-index scale (low → high). Dialogs use CSS var `--z-idx` via `z-dynamic`.
 *
 * | Layer              | Value  | Usage                          |
 * |--------------------|--------|--------------------------------|
 * | row scroll fade    | 58     | MovieList edge gradients       |
 * | card hover expand  | 80     | MovieGrid hover lift           |
 * | row scroll arrows  | 90     | Above card hover so row arrows stay clickable |
 * | dialog stack base  | 9_999  | BaseDialog / watch fullscreen  |
 * | cast dialog base   | 10_000 | Nested cast on title           |
 * | route transition   | 99_999 | TransitionContext overlay      |
 */
export const Z_INDEX = {
  ROW_SCROLL_FADE: 58,
  CARD_HOVER: 80,
  ROW_SCROLL_CONTROLS: 90,
  DIALOG: 9_999,
  CAST_DIALOG: 10_000,
  REPORT_ISSUE_DIALOG: 11_000,
  TRANSITION_OVERLAY: 99_999,
} as const;