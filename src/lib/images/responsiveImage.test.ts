import { describe, expect, it, vi } from "vitest";
import { IMAGE_SIZES } from "@/constants/images";

vi.mock("@/lib/env/env", () => ({
  config: {
    customApi: {
      baseUrl: "https://api.test.local/api/v1/public",
      imageBaseUrl: "https://cdn.test.local/",
    },
    images: {
      extraHosts: [],
      remoteHostWildcard: "",
    },
  },
}));

vi.mock("next/image", () => ({
  getImageProps: ({
    src,
    quality,
    sizes,
    alt,
    className,
    loading,
    fetchPriority,
  }: {
    src: string;
    quality?: number;
    sizes?: string;
    alt: string;
    className?: string;
    loading?: "eager" | "lazy";
    fetchPriority?: "high" | "low" | "auto";
  }) => ({
    props: {
      src: `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=${quality}`,
      srcSet: `/_next/image?url=${encodeURIComponent(src)}&w=640&q=${quality} 640w, /_next/image?url=${encodeURIComponent(src)}&w=1920&q=${quality} 1920w`,
      sizes,
      alt,
      className,
      loading,
      fetchPriority,
    },
  }),
}));

import {
  buildResponsiveImageSources,
  RESPONSIVE_IMAGE_MEDIA,
} from "./responsiveImage";

describe("buildResponsiveImageSources", () => {
  it("generates device-tiered <source> quality variants while preserving sizes for DPR", () => {
    const result = buildResponsiveImageSources({
      src: "https://cdn.test.local/movies/1/backdrop.jpg",
      alt: "Hero",
      sizes: IMAGE_SIZES.CAST_DIALOG_HERO,
      priority: true,
    });

    expect(result.optimized).toBe(true);
    expect(result.sources).toHaveLength(3);

    expect(result.sources[0].media).toBe(RESPONSIVE_IMAGE_MEDIA.largeDesktop);
    expect(result.sources[0].srcSet).toContain("q=95");
    expect(result.sources[0].sizes).toBe(IMAGE_SIZES.CAST_DIALOG_HERO);

    expect(result.sources[1].media).toBe(RESPONSIVE_IMAGE_MEDIA.desktop);
    expect(result.sources[1].srcSet).toContain("q=90");

    expect(result.sources[2].media).toBe(RESPONSIVE_IMAGE_MEDIA.tablet);
    expect(result.sources[2].srcSet).toContain("q=82");

    expect(result.imgProps.srcSet).toContain("q=75");
    expect(result.imgProps.loading).toBe("eager");
    expect(result.imgProps.fetchPriority).toBe("high");
  });

  it("preserves raw URLs for non-optimizable origins", () => {
    const external = "https://other-cdn.example.com/photo.jpg";
    const result = buildResponsiveImageSources({
      src: external,
      alt: "External",
      sizes: IMAGE_SIZES.HERO_BACKDROP,
    });

    expect(result.optimized).toBe(false);
    expect(result.sources).toEqual([]);
    expect(result.imgProps.src).toBe(external);
  });

  it("respects explicit originalQuality passthrough", () => {
    const url = "https://cdn.test.local/movies/1/backdrop.jpg";
    const result = buildResponsiveImageSources({
      src: url,
      alt: "Original",
      sizes: IMAGE_SIZES.HERO_BACKDROP,
      originalQuality: true,
    });

    expect(result.optimized).toBe(false);
    expect(result.sources).toEqual([]);
    expect(result.imgProps.src).toBe(url);
  });
});
