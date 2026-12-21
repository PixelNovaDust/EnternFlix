import { useImperativeHandle, useRef, type ForwardedRef } from "react";

export function usePreviewVideoRef(ref: ForwardedRef<HTMLVideoElement>) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useImperativeHandle(ref, () => videoRef.current as HTMLVideoElement, []);

  return videoRef;
}