import { memo } from "react";
import {
  DynamicIcon as Icon,
  DynamicCircularButton as CircularButton,
} from "@/utils/dynamicImports";
import { ScrollButtonProps } from "@/types/components";
import { MOVIE_LIST_CARD_TRACK_HEIGHT_CLASS } from "./movieListRowLayout";

export default function ScrollButton({
  direction,
  onClick,
  show,
}: ScrollButtonProps) {
  if (!show) return null;

  const isLeft = direction === "left";

  return (
    <div
      className={`absolute top-0 ${MOVIE_LIST_CARD_TRACK_HEIGHT_CLASS} z-row-scroll-controls flex items-center pointer-events-none ${
        isLeft ? "left-0 justify-start" : "right-0 justify-end"
      }`}
    >
      <div
        className={`flex h-full items-center pointer-events-auto ${
          isLeft
            ? "w-14 sm:w-16 md:w-[4.5rem] bg-gradient-to-r from-black/55 via-black/25 to-transparent pl-1 sm:pl-2 md:pl-3"
            : "w-14 sm:w-16 md:w-[4.5rem] bg-gradient-to-l from-black/55 via-black/25 to-transparent pr-1 sm:pr-2 md:pr-3 justify-end"
        }`}
      >
        <CircularButton
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onClick();
          }}
          onMouseDown={(e) => e.stopPropagation()}
          variant="muted"
          size="md"
          aria-label={`Scroll ${direction}`}
          className="relative z-[1] bg-black/45 backdrop-blur-sm !border-0 shadow-md hover:bg-black/60"
          icon={
            <Icon
              name={isLeft ? "chevronLeft" : "chevronRight"}
              size={24}
              className="text-white"
            />
          }
        />
      </div>
    </div>
  );
}