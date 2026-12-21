"use client";

import { useEffect } from "react";
import { lockBodyScroll } from "@/lib/dom/bodyScrollLock";

export function useDialogBodyScroll(showDialog: boolean) {
  useEffect(() => {
    if (!showDialog) return;
    return lockBodyScroll();
  }, [showDialog]);
}
