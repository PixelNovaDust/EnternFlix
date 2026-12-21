import { useState, useCallback, useEffect, useRef } from "react";
import { VIDEO_CONTROLS } from "@/constants/video";

export function useControlFeedback() {
  const [activeControl, setActiveControl] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerFeedback = useCallback((controlName: string) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    setActiveControl(controlName);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setActiveControl(null);
    }, VIDEO_CONTROLS.CONTROL_FEEDBACK_DURATION);
  }, []);

  return {
    activeControl,
    triggerFeedback,
  };
}
