import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import RemoteImage from "./RemoteImage";

vi.mock("@/utils/nextImageSource", () => ({
  isNextImageOptimizable: vi.fn((src: string) =>
    src.includes("cdn.example.test"),
  ),
}));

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
    // eslint-disable-next-line @next/next/no-img-element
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
  beforeEach(() => {
    vi.clearAllMocks();
  });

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

  it("renders next/image when src is provided", () => {
    render(
      <RemoteImage
        src="https://cdn.example.test/poster.jpg"
        alt="movie poster"
        width={100}
        height={150}
      />,
    );
    const img = screen.getByTestId("next-image");
    expect(img).toHaveAttribute("src", "https://cdn.example.test/poster.jpg");
    expect(img).toHaveAttribute("alt", "movie poster");
  });

  it("enables next optimization for allowed CDN hosts", () => {
    render(
      <RemoteImage
        src="https://cdn.example.test/poster.jpg"
        alt="movie poster"
        width={100}
        height={150}
      />,
    );
    expect(screen.getByTestId("next-image")).toHaveAttribute(
      "data-unoptimized",
      "false",
    );
  });

  it("skips optimization for unknown remote hosts", () => {
    render(
      <RemoteImage
        src="https://unknown.test/poster.jpg"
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
        src="https://cdn.example.test/missing.jpg"
        alt="movie poster"
        width={100}
        height={150}
      />,
    );
    fireEvent.error(screen.getByTestId("next-image"));
    expect(screen.getByText("Unable to load image")).toBeInTheDocument();
    expect(screen.queryByTestId("next-image")).not.toBeInTheDocument();
  });
});