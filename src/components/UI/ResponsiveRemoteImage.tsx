"use client";

import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { CARD_PLACEHOLDER_BG } from "@/components/UI/RemoteImage";
import { HERO_QUALITY_TIERS } from "@/constants/images";
import {
  buildResponsiveImageSources,
  type ImageQualityTiers,
} from "@/lib/images/responsiveImage";

interface ResponsiveRemoteImageProps {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  fallbackText?: string;
  errorText?: string;
  fallbackClassName?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  qualityTiers?: ImageQualityTiers;
  originalQuality?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

const DEFAULT_FALLBACK_CLASS = `w-full h-full flex items-center justify-center text-gray-400 text-sm ${CARD_PLACEHOLDER_BG} rounded-md`;

/**
 * Browser-native responsive `<picture>` image component for hero surfaces
 * (`Banner`, `CastDialog`, `DialogBanner`) powered by Next.js `getImageProps`.
 */
export default function ResponsiveRemoteImage({
  src,
  alt,
  sizes,
  fill = true,
  width,
  height,
  className,
  fallbackText = "Image not available",
  errorText = "Unable to load image",
  fallbackClassName,
  priority = false,
  loading,
  fetchPriority,
  qualityTiers = HERO_QUALITY_TIERS,
  originalQuality = false,
  onLoad,
  onError,
}: ResponsiveRemoteImageProps) {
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

  const descriptor = buildResponsiveImageSources({
    src: resolvedSrc,
    alt,
    sizes,
    fill,
    width,
    height,
    className,
    priority,
    loading,
    fetchPriority,
    qualityTiers,
    originalQuality,
  });

  const handleImgRef = (node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0) {
      onLoad?.();
    }
  };

  if (!descriptor.optimized || descriptor.sources.length === 0) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- non-optimizable URL or explicit originalQuality passthrough
      <img
        ref={handleImgRef}
        {...descriptor.imgProps}
        alt={alt}
        onLoad={onLoad}
        onError={() => {
          setFailedSrc(resolvedSrc);
          onError?.();
        }}
      />
    );
  }

  return (
    <picture className={fill ? "contents" : undefined}>
      {descriptor.sources.map((source) => (
        <source
          key={source.media}
          media={source.media}
          srcSet={source.srcSet}
          sizes={source.sizes}
        />
      ))}
      <img
        ref={handleImgRef}
        {...descriptor.imgProps}
        alt={alt}
        onLoad={onLoad}
        onError={() => {
          setFailedSrc(resolvedSrc);
          onError?.();
        }}
      />
    </picture>
  );
}
