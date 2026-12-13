import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import RemoteImage from "./RemoteImage";

vi.mock("next/image", () => ({
  __esModule: true,
  default: ({
    src,
    alt,
    unoptimized,
    quality,
    onError,
    ...rest
  }: {
    src: string;
    alt: string;
    unoptimized?: boolean;
    quality?: number;
    onError?: React.ReactEventHandler<HTMLImageElement>;
  }) => (

    <img
      src={src}
      alt={alt}
      data-testid="next-image"
      data-unoptimized={unoptimized ? "true" : "false"}
      data-quality={quality ?? ""}
      {...rest}
      onError={onError}
    />
  ),
}));

describe("RemoteImage", () => {
  it("renders fallback element when src is missing", () => {
    render(<RemoteImage src={null} alt="poster" />);
    expect(screen.getByText(/image not available/i)).toBeInTheDocument();
    expect(screen.queryByTestId("next-image")).not.toBeInTheDocument();
  });

  it("fills the parent when fill is set and src is missing", () => {
    render(<RemoteImage src={null} alt="poster" fill />);
    expect(screen.getByText(/image not available/i)).toHaveClass(
      "absolute",
      "inset-0",
      "bg-zinc-800/40",
    );
  });

  it("keeps the shared loader background when a custom fallback class is provided", () => {
    render(
      <RemoteImage
        src={undefined}
        alt="poster"
        fallbackText="No poster"
        fallbackClassName="custom-fallback rounded"
      />,
    );
    const fallback = screen.getByText("No poster");
    expect(fallback).toHaveClass("custom-fallback", "bg-zinc-800/40");
  });

  it("renders next/image when src is provided", () => {
    render(
      <RemoteImage
        src="https://cdn.test/poster.jpg"
        alt="movie poster"
        width={100}
        height={150}
      />,
    );
    const img = screen.getByTestId("next-image");
    expect(img).toHaveAttribute("src", "https://cdn.test/poster.jpg");
    expect(img).toHaveAttribute("alt", "movie poster");
  });

  it("preserves absolute CDN urls without next optimization", () => {
    render(
      <RemoteImage
        src="https://cdn.test/poster.jpg"
        alt="movie poster"
        width={100}
        height={150}
      />,
    );
    expect(screen.getByTestId("next-image")).toHaveAttribute(
      "data-unoptimized",
      "true",
    );
  });

  it("falls back when the remote image errors", () => {
    render(
      <RemoteImage
        src="https://cdn.test/missing.jpg"
        alt="movie poster"
        width={100}
        height={150}
      />,
    );
    fireEvent.error(screen.getByTestId("next-image"));
    expect(screen.getByText("Unable to load image")).toBeInTheDocument();
    expect(screen.queryByTestId("next-image")).not.toBeInTheDocument();
  });

  it("retries when src changes after a failure", () => {
    const { rerender } = render(
      <RemoteImage src="https://cdn.test/a.jpg" alt="a" width={10} height={10} />,
    );
    fireEvent.error(screen.getByTestId("next-image"));
    expect(screen.getByText("Unable to load image")).toBeInTheDocument();
    rerender(
      <RemoteImage src="https://cdn.test/b.jpg" alt="a" width={10} height={10} />,
    );
    expect(screen.getByTestId("next-image")).toHaveAttribute(
      "src",
      "https://cdn.test/b.jpg",
    );
  });
});
