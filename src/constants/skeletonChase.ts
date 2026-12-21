import type { CSSProperties } from "react";

export const SKELETON_CHASE_STEP_MS = 500;
export const SKELETON_CHASE_SLOTS = 5;

export const SKELETON_CHASE_CLASS = "animate-skeleton-chase";

export function skeletonChaseStyle(index: number): CSSProperties {
  const slot = index % SKELETON_CHASE_SLOTS;
  return {
    animationDelay: `${slot * SKELETON_CHASE_STEP_MS}ms`,
    animationDuration: `${SKELETON_CHASE_SLOTS * SKELETON_CHASE_STEP_MS}ms`,
  };
}