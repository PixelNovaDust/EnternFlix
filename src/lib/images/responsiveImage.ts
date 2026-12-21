import { getImageProps } from "next/image";
import type { ImgHTMLAttributes } from "react";
import { HERO_QUALITY_TIERS } from "@/constants/images";
import { isNextImageOptimizable } from "@/utils/nextImageSource";

export interface ImageQualityTiers {
  /** < 640px */
  mobile: number;
  /** 640px - 1023px */
  tablet: number;
  /** 1024px - 1919px */
  desktop: number;
  /** >= 1920px (large desktop / 4K) */
  largeDesktop: number;
}

export const RESPONSIVE_IMAGE_MEDIA = {
  largeDesktop: "(min-width: 1920px)",
  desktop: "(min-width: 1024px)",
  tablet: "(min-width: 640px)",
} as const;

export interface ResponsiveImageSourceSpec {
  media: string;
  srcSet: string;
  sizes: string;
}

export interface BuildResponsiveImageOptions {
  src: string;
  alt: string;
  sizes: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  decoding?: "async" | "sync" | "auto";
  qualityTiers?: ImageQualityTiers;
  /** Forces raw URL passthrough without optimizer transformations. */
  originalQuality?: boolean;
}

export interface ResponsiveImageDescriptor {
  optimized: boolean;
  sources: ResponsiveImageSourceSpec[];
  imgProps: ImgHTMLAttributes<HTMLImageElement>;
}

/**
 * Generates browser-native `<picture>` sources using Next.js `getImageProps`.
 *
 * - Keeps resolution/DPR selection inside native `srcSet` + `sizes`
 *   (no JS viewport listeners, no hydration mismatches).
 * - Varies compression `quality` across viewport breakpoints via `<source media>`.
 * - Safely preserves raw URLs when the source is not optimizable by `next/image`.
 */
export function buildResponsiveImageSources({
  src,
  alt,
  sizes,
  fill = true,
  width,
  height,
  className,
  priority = false,
  loading,
  fetchPriority,
  decoding = "async",
  qualityTiers = HERO_QUALITY_TIERS,
  originalQuality = false,
}: BuildResponsiveImageOptions): ResponsiveImageDescriptor {
  const trimmed = src.trim();
  const canOptimize = !originalQuality && isNextImageOptimizable(trimmed);
  const resolvedLoading = loading ?? (priority ? "eager" : "lazy");
  const resolvedFetchPriority = fetchPriority ?? (priority ? "high" : undefined);

  if (!canOptimize) {
    return {
      optimized: false,
      sources: [],
      imgProps: {
        src: trimmed,
        alt,
        className,
        loading: resolvedLoading,
        decoding,
        fetchPriority: resolvedFetchPriority,
        ...(fill
          ? {
              style: {
                position: "absolute",
                height: "100%",
                width: "100%",
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
              },
            }
          : { width, height }),
      },
    };
  }

  const base = {
    src: trimmed,
    alt,
    sizes,
    className,
    priority,
    loading: resolvedLoading,
    fetchPriority: resolvedFetchPriority,
    decoding,
    ...(fill ? { fill: true as const } : { width, height }),
  };

  const largeDesktop = getImageProps({
    ...base,
    quality: qualityTiers.largeDesktop,
  }).props;
  const desktop = getImageProps({
    ...base,
    quality: qualityTiers.desktop,
  }).props;
  const tablet = getImageProps({
    ...base,
    quality: qualityTiers.tablet,
  }).props;
  const mobile = getImageProps({
    ...base,
    quality: qualityTiers.mobile,
  }).props;

  const sources: ResponsiveImageSourceSpec[] = [];
  if (largeDesktop.srcSet) {
    sources.push({
      media: RESPONSIVE_IMAGE_MEDIA.largeDesktop,
      srcSet: largeDesktop.srcSet,
      sizes,
    });
  }
  if (desktop.srcSet) {
    sources.push({
      media: RESPONSIVE_IMAGE_MEDIA.desktop,
      srcSet: desktop.srcSet,
      sizes,
    });
  }
  if (tablet.srcSet) {
    sources.push({
      media: RESPONSIVE_IMAGE_MEDIA.tablet,
      srcSet: tablet.srcSet,
      sizes,
    });
  }

  return {
    optimized: true,
    sources,
    imgProps: mobile,
  };
}
