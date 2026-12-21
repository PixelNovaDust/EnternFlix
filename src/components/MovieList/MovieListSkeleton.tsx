import { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import {
  SKELETON_CHASE_CLASS,
  SKELETON_CHASE_SLOTS,
  skeletonChaseStyle,
} from "@/constants/skeletonChase";

const SKELETON_COUNT = SKELETON_CHASE_SLOTS;

interface MovieListSkeletonProps {
  title?: string;
}

export default function MovieListSkeleton({ title }: MovieListSkeletonProps) {
  return (
    <div
      className="mt-4 space-y-4 relative overflow-visible"
      role="status"
      aria-label={title ? `Loading ${title}` : "Loading content"}
    >
      <div className="px-4 md:px-12">
        {title ? (
          <h2 className="text-white text-base sm:text-lg md:text-xl lg:text-2xl font-medium">
            {title}
          </h2>
        ) : (
          <div
            className={`h-5 sm:h-6 md:h-7 lg:h-8 w-32 sm:w-40 md:w-48 ${CARD_PLACEHOLDER_BG} rounded animate-pulse`}
          />
        )}
      </div>

      <div className="flex gap-2 overflow-x-hidden w-full">
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <div
            key={index}
            className={`flex-none w-[200px] sm:w-[240px] md:w-[280px] lg:w-[320px] aspect-video rounded-md ${SKELETON_CHASE_CLASS}${
              index === 0 ? " ml-3 sm:ml-4 md:ml-12" : ""
            }${index === SKELETON_COUNT - 1 ? " mr-3 sm:mr-4 md:mr-12" : ""}`}
            style={skeletonChaseStyle(index)}
          />
        ))}
      </div>
    </div>
  );
}