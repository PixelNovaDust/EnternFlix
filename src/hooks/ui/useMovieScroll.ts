import { useCallback } from "react";

export const MOVIE_ROW_SCROLL_CARD_STEP = 2;

export const useMovieScroll = (
  scrollRef: React.RefObject<HTMLDivElement | null>,
  checkScrollButtons: () => void,
) => {
  const scroll = useCallback(
    (direction: "left" | "right") => {
      const current = scrollRef.current;
      if (!current) return;

      const firstSlot = current.children.item(0);
      const secondSlot = current.children.item(1);
      let scrollAmount = current.clientWidth * 0.85;

      if (firstSlot instanceof HTMLElement) {
        const cardWidth = firstSlot.offsetWidth;
        const gapWidth =
          secondSlot instanceof HTMLElement
            ? Math.max(0, secondSlot.offsetLeft - firstSlot.offsetLeft - cardWidth)
            : 8;
        scrollAmount = (cardWidth + gapWidth) * MOVIE_ROW_SCROLL_CARD_STEP;
      }

      current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });

      setTimeout(checkScrollButtons, 400);
    },
    [scrollRef, checkScrollButtons],
  );

  return { scroll };
};
