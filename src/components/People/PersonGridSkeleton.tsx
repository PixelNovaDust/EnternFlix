import {
  SKELETON_CHASE_CLASS,
  skeletonChaseStyle,
} from "@/constants/skeletonChase";

const SKELETON_COUNT = 14;

const PERSON_ROW_GRID_CLASS =
  "grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-x-2 gap-y-3 sm:gap-x-2.5 sm:gap-y-3.5 md:gap-x-3 md:gap-y-4 lg:gap-4";

const PERSON_ROW_GRID_COMPACT_CLASS =
  "grid w-full grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-x-1 gap-y-3.5 sm:gap-x-1.5 sm:gap-y-4 md:gap-y-5";

interface PersonGridSkeletonProps {
  compact?: boolean;
  skeletonCount?: number;
}

export default function PersonGridSkeleton({
  compact = false,
  skeletonCount = SKELETON_COUNT,
}: PersonGridSkeletonProps) {
  const layoutClass = `w-full max-w-[2400px] mx-auto ${
    compact ? PERSON_ROW_GRID_COMPACT_CLASS : PERSON_ROW_GRID_CLASS
  }`;

  return (
    <div
      className={layoutClass}
      role="status"
      aria-live="polite"
      aria-label="Loading performers"
    >
      {Array.from({ length: skeletonCount }, (_, index) => (
        <div
          key={index}
          className={`aspect-[2/3] min-w-0 rounded-sm ${SKELETON_CHASE_CLASS}`}
          style={skeletonChaseStyle(index)}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
