import { useState, useRef, useCallback, useEffect } from "react";
import { VIDEO_CONTROLS } from "@/constants/video";

export function useControlsVisibility(isPlaying: boolean) {
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const pointerInControlsRef = useRef(false);

  const clearHideTimeout = useCallback(() => {
    if (controlsTimeoutRef.current !== undefined) {
      clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = undefined;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimeout();
    if (!isPlaying || pointerInControlsRef.current) return;
    controlsTimeoutRef.current = setTimeout(() => {
      if (!pointerInControlsRef.current) {
        setShowControls(false);
      }
    }, VIDEO_CONTROLS.CONTROLS_HIDE_DELAY);
  }, [isPlaying, clearHideTimeout]);

  const hideControls = useCallback(() => {
    clearHideTimeout();
    pointerInControlsRef.current = false;
    if (!isPlaying) return;
    setShowControls(false);
  }, [isPlaying, clearHideTimeout]);

  const revealControls = useCallback(() => {
    setShowControls(true);
    if (pointerInControlsRef.current) {
      clearHideTimeout();
      return;
    }
    scheduleHide();
  }, [scheduleHide, clearHideTimeout]);

  const toggleControls = useCallback(() => {
    if (!isPlaying) {
      revealControls();
      return;
    }
    if (showControls) {
      hideControls();
    } else {
      revealControls();
    }
  }, [isPlaying, showControls, hideControls, revealControls]);

  const handleMouseMove = useCallback(() => {
    revealControls();
  }, [revealControls]);

  const handleControlsPointerEnter = useCallback(() => {
    pointerInControlsRef.current = true;
    setShowControls(true);
    clearHideTimeout();
  }, [clearHideTimeout]);

  const handleControlsPointerLeave = useCallback(() => {
    pointerInControlsRef.current = false;
    scheduleHide();
  }, [scheduleHide]);

  const handleMouseLeave = useCallback(() => {
    pointerInControlsRef.current = false;
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => {
    if (!isPlaying) {
      clearHideTimeout();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- keep player controls visible whenever paused
      setShowControls(true);
      return;
    }
    scheduleHide();
    return clearHideTimeout;
  }, [isPlaying, scheduleHide, clearHideTimeout]);

  useEffect(() => () => clearHideTimeout(), [clearHideTimeout]);

  return {
    showControls,
    revealControls,
    hideControls,
    toggleControls,
    handleMouseMove,
    handleMouseLeave,
    handleControlsPointerEnter,
    handleControlsPointerLeave,
  };
}