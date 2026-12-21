import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ResponsiveRemoteImage from "./ResponsiveRemoteImage";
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
  }: {
    src: string;
    quality?: number;
    sizes?: string;
    alt: string;
    className?: string;
    loading?: "eager" | "lazy";
  }) => ({
    props: {
      src: `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=${quality}`,
      srcSet: `/_next/image?url=${encodeURIComponent(src)}&w=640&q=${quality} 640w`,
      sizes,
      alt,
      className,
      loading,
    },
  }),
}));

describe("ResponsiveRemoteImage", () => {
  it("renders a <picture> with tiered <source> elements for optimizable URLs", () => {
    const { container } = render(
      <ResponsiveRemoteImage
        src="https://cdn.test.local/movies/1/hero.jpg"
        alt="Featured movie"
        sizes={IMAGE_SIZES.DIALOG_BANNER_HERO}
        priority
      />,
    );

    const picture = container.querySelector("picture");
    expect(picture).toBeTruthy();
    const sources = container.querySelectorAll("source");
    expect(sources).toHaveLength(3);
    expect(sources[0].getAttribute("media")).toBe("(min-width: 1920px)");
    expect(sources[0].getAttribute("sizes")).toBe(IMAGE_SIZES.DIALOG_BANNER_HERO);
    expect(screen.getByRole("img", { name: "Featured movie" })).toBeInTheDocument();
  });

  it("renders fallback when src is missing", () => {
    render(
      <ResponsiveRemoteImage
        src=""
        alt="Missing"
        sizes={IMAGE_SIZES.HERO_BACKDROP}
        fallbackText="No banner"
      />,
    );
    expect(screen.getByRole("img", { name: "No banner" })).toBeInTheDocument();
  });

  it("renders error fallback after image fails to load", () => {
    const onError = vi.fn();
    render(
      <ResponsiveRemoteImage
        src="https://cdn.test.local/movies/1/broken.jpg"
        alt="Broken hero"
        sizes={IMAGE_SIZES.HERO_BACKDROP}
        errorText="Failed to load"
        onError={onError}
      />,
    );

    fireEvent.error(screen.getByRole("img", { name: "Broken hero" }));
    expect(onError).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("img", { name: "Failed to load" })).toBeInTheDocument();
  });
});
