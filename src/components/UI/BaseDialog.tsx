"use client";

import type { CSSProperties } from "react";
import type { BaseDialogProps } from "@/types/components";
import { useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { useVideo } from "@/contexts/VideoContext";
import { lockBodyScroll } from "@/lib/dom/bodyScrollLock";

export default function BaseDialog({
  isOpen,
  onClose,
  onBack,
  children,
  zIndex = 9999,
  className = "",
  contentAlignment = "center",
  ariaLabel,
  ariaLabelledBy,
  overlayClassName = "",
  scrollContainerRef,
}: BaseDialogProps) {
  const [isClosing, setIsClosing] = useState(false);
  const [isEntering, setIsEntering] = useState(false);
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isMounted, setIsMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);
  const { pauseBanner, resumeBanner } = useVideo();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-mount gate for createPortal hydration safety
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isClosing) return;
    const timer = setTimeout(() => {
      setShouldRender(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [isClosing]);

  const handleClose = useCallback(() => {
    setIsEntering(false);
    setIsClosing(true);
    onClose();
  }, [onClose]);

  const handleBack = useCallback(() => {
    if (!onBack) return;
    setIsEntering(false);
    setIsClosing(true);
    onBack();
  }, [onBack]);

  useEffect(() => {
    if (!isOpen) return;
    pauseBanner();
    const unlock = lockBodyScroll();
    return () => {
      unlock();
      resumeBanner();
    };
  }, [isOpen, pauseBanner, resumeBanner]);

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- keep portal mounted during open/close animation
      setShouldRender(true);
      setIsClosing(false);
      let raf2: number | null = null;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setIsEntering(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2 !== null) cancelAnimationFrame(raf2);
      };
    } else if (shouldRender) {
      setIsEntering(false);
      setIsClosing(true);
    }
  }, [isOpen, shouldRender]);

  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        if (onBack) {
          handleBack();
        } else {
          handleClose();
        }
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscapeKey);
    }

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isOpen, handleClose, handleBack, onBack]);

  useEffect(() => {
    if (!isOpen || !isMounted) return;

    previouslyFocusedElementRef.current =
      document.activeElement as HTMLElement | null;

    const focusTarget = dialogRef.current?.querySelector<HTMLElement>(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
    );
    focusTarget?.focus();

    return () => {
      previouslyFocusedElementRef.current?.focus();
    };
  }, [isOpen, isMounted]);

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;

    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
    );
    if (!focusable || focusable.length === 0) return;

    const firstElement = focusable[0];
    const lastElement = focusable[focusable.length - 1];
    const activeElement = document.activeElement as HTMLElement | null;

    if (event.shiftKey && activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  };

  if (!shouldRender || !isMounted) return null;

  return createPortal(
    <div
      ref={scrollContainerRef}
      className={`fixed inset-0 bg-black/50 overflow-y-auto no-scrollbar [overflow-anchor:none] z-dynamic transition-opacity duration-500 ease-in-out ${
        isClosing ? "opacity-0" : isEntering ? "opacity-100" : "opacity-0"
      } ${overlayClassName}`}
      style={{ "--z-idx": zIndex } as CSSProperties}
      onClick={onBack ? handleBack : handleClose}
      role="presentation"
    >
      <div
        className={`min-h-full flex justify-center py-8 ${
          contentAlignment === "start" ? "items-start" : "items-center"
        }`}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? "Dialog")}
          aria-labelledby={ariaLabelledBy}
          className={`bg-zinc-900 rounded-lg shadow-2xl overflow-hidden transition-all duration-500 ease-in-out origin-center transform-gpu will-change-transform [backface-visibility:hidden] ${
            isClosing
              ? "scale-75 opacity-0"
              : isEntering
                ? "scale-100 opacity-100"
                : "scale-75 opacity-0"
          } ${className}`}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={handleDialogKeyDown}
        >
          {typeof children === "function"
            ? children({ handleClose, handleBack })
            : children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
