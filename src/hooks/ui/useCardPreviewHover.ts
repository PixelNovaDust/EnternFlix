import { useCallback, useState } from "react";

const DESKTOP_PREVIEW_MQ = "(min-width: 768px)";

function isDesktopHoverCapable(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(DESKTOP_PREVIEW_MQ).matches;
}

/** Enables card preview video only while the pointer is over the card (md+). */
export function useCardPreviewHover() {
  const [previewActive, setPreviewActive] = useState(false);

  const onMouseEnter = useCallback(() => {
    if (isDesktopHoverCapable()) {
      setPreviewActive(true);
    }
  }, []);

  const onMouseLeave = useCallback(() => {
    setPreviewActive(false);
  }, []);

  return { previewActive, onMouseEnter, onMouseLeave };
}