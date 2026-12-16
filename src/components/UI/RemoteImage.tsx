"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { IMAGE_QUALITY } from "@/constants/images";
import { isNextImageOptimizable } from "@/utils/nextImageSource";

type RemoteImageProps = Omit<ImageProps, "src" | "alt" | "onError"> & {
  src: string | null | undefined;
  alt: string;

  fallbackText?: string;

  errorText?: string;
  fallbackClassName?: string;

  onError?: () => void;
  /** CDN/http(s) src as-is — no next/image re-encode or quality cap. */
  originalQuality?: boolean;
};

export const CARD_PLACEHOLDER_BG = "bg-zinc-800/40";

const DEFAULT_FALLBACK_CLASS = `w-full h-full flex items-center justify-center text-gray-400 text-sm ${CARD_PLACEHOLDER_BG} rounded-md`;

export default function RemoteImage({
  src,
  alt,
  fallbackText = "Image not available",
  errorText = "Unable to load image",
  fallbackClassName,
  fill,
  unoptimized,
  quality,
  priority,
  loading,
  onError,
  originalQuality = false,
  ...imageProps
}: RemoteImageProps) {
  const resolvedSrc = src?.trim() || null;

  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = resolvedSrc !== null && failedSrc === resolvedSrc;

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={failed ? errorText : fallbackText}
        className={twMerge(
          DEFAULT_FALLBACK_CLASS,
          fill && "absolute inset-0",
          fallbackClassName,
        )}
      >
        {failed ? errorText : fallbackText}
      </div>
    );
  }

  const canOptimize = originalQuality
    ? false
    : unoptimized === undefined
      ? isNextImageOptimizable(resolvedSrc)
      : !unoptimized;
  const resolvedLoading = loading ?? (priority ? "eager" : undefined);

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      fill={fill}
      priority={priority}
      loading={resolvedLoading}
      unoptimized={!canOptimize}
      quality={quality ?? IMAGE_QUALITY.DEFAULT}
      onError={() => {
        setFailedSrc(resolvedSrc);
        onError?.();
      }}
      {...imageProps}
    />
  );
}