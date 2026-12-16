"use client";

import { useEffect, useState } from "react";
import {
  type GridColumnPreset,
  getEffectiveColumnCount,
} from "@/lib/grid/effectiveGridColumns";

export function useEffectiveGridColumns(preset: GridColumnPreset): number {
  const [columnCount, setColumnCount] = useState(() =>
    typeof window !== "undefined"
      ? getEffectiveColumnCount(window.innerWidth, preset)
      : preset === "person"
        ? 2
        : 4,
  );

  useEffect(() => {
    const update = () => {
      setColumnCount(getEffectiveColumnCount(window.innerWidth, preset));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [preset]);

  return columnCount;
}