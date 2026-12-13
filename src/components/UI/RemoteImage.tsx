"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { IMAGE_QUALITY } from "@/constants/images";

type RemoteImageProps = Omit<ImageProps, "src" | "alt" | "onError"> & {
  src: string | null | undefined;
  alt: string;

  fallbackText?: string;

  errorText?: string;
  fallbackClassName?: string;

  onError?: () => void;
};

export const CARD_PLACEHOLDER_BG = "bg-zinc-800/40";

const DEFAULT_FALLBACK_CLASS = `w-full h-full flex items-center justify-center text-gray-400 text-sm ${CARD_PLACEHOLDER_BG} rounded-md`;

const isAbsoluteUrl = (value: string) => /^https?:\/\//.test(value);

export default function RemoteImage({
  src,
  alt,
  fallbackText = "Image not available",
  errorText = "Unable to load image",
  fallbackClassName,
  fill,
  unoptimized,
  quality,
  onError,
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

  const preserveOriginal = isAbsoluteUrl(resolvedSrc);

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      fill={fill}

      unoptimized={unoptimized ?? preserveOriginal}
      quality={quality ?? (preserveOriginal ? undefined : IMAGE_QUALITY.DEFAULT)}
      onError={() => {
        setFailedSrc(resolvedSrc);
        onError?.();
      }}
      {...imageProps}
    />
  );
}
