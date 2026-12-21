"use client";

import { twMerge } from "tailwind-merge";
import type { ReactNode } from "react";

interface PreviewControlsHitAreaProps {
  children: ReactNode;
  className?: string;
  "data-prevent-title-open"?: boolean;
}

/** Keeps mute/replay clicks from bubbling to card navigation or resetting preview focus state. */
export default function PreviewControlsHitArea({
  children,
  className,
  "data-prevent-title-open": preventTitleOpen,
}: PreviewControlsHitAreaProps) {
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- event propagation barrier around native buttons
    <div
      data-prevent-title-open={preventTitleOpen ? "" : undefined}
      className={twMerge("relative z-10 pointer-events-auto", className)}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </div>
  );
}