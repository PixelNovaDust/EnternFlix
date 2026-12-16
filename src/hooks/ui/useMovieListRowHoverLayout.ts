"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import {
  readMovieCardViewportPosition,
  type MovieCardViewportPosition,
} from "@/utils/layoutHelpers";

export function useMovieListRowHoverLayout(
  scrollRef: RefObject<HTMLDivElement | null>,
  onScrollActivity?: () => void,
  onRowCardHoverChange?: (hovering: boolean) => void,
) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoverViewportPosition, setHoverViewportPosition] =
    useState<MovieCardViewportPosition>("center");

  const measureHoveredCard = useCallback(() => {
    const list = scrollRef.current;
    if (!list || hoveredIndex === null) return;

    const slot = list.children.item(hoveredIndex);
    if (!(slot instanceof HTMLElement)) return;

    setHoverViewportPosition(
      readMovieCardViewportPosition(slot.getBoundingClientRect()),
    );
  }, [scrollRef, hoveredIndex]);

  useEffect(() => {
    const list = scrollRef.current;
    if (!list) return;

    const handleScroll = () => {
      onScrollActivity?.();
      measureHoveredCard();
    };

    list.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", measureHoveredCard);

    return () => {
      list.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", measureHoveredCard);
    };
  }, [scrollRef, measureHoveredCard, onScrollActivity]);

  useEffect(() => {
    measureHoveredCard();
  }, [hoveredIndex, measureHoveredCard]);

  useEffect(() => {
    onRowCardHoverChange?.(hoveredIndex !== null);
  }, [hoveredIndex, onRowCardHoverChange]);

  const onCardHoverEnter = useCallback((index: number) => {
    setHoveredIndex(index);
  }, []);

  const onCardHoverLeave = useCallback(() => {
    setHoveredIndex(null);
    setHoverViewportPosition("center");
  }, []);

  const viewportPositionForIndex = useCallback(
    (index: number): MovieCardViewportPosition =>
      hoveredIndex === index ? hoverViewportPosition : "center",
    [hoveredIndex, hoverViewportPosition],
  );

  return {
    onCardHoverEnter,
    onCardHoverLeave,
    viewportPositionForIndex,
  };
}