import { useEffect, useRef, type ForwardedRef } from "react";

export function usePreviewVideoRef(ref: ForwardedRef<HTMLVideoElement>) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    if (typeof ref === "function") {
      ref(element);
    } else if (ref) {
      ref.current = element;
    }
  }, [ref]);

  return videoRef;
}