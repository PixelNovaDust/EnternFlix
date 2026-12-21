let activeLocks = 0;

/**
 * Ref-counted document body scroll lock so stacked dialogs or overlays
 * cannot prematurely unlock scrolling or leave the page frozen on unmount.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === "undefined") return () => {};
  activeLocks += 1;
  document.body.style.overflow = "hidden";

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeLocks = Math.max(0, activeLocks - 1);
    if (activeLocks === 0) {
      document.body.style.overflow = "";
    }
  };
}
