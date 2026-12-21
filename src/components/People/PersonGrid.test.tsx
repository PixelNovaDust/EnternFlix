import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PersonCard } from "./PersonGrid";

vi.mock("@/components/UI/RemoteImage", () => ({
  CARD_PLACEHOLDER_BG: "bg-zinc-800/40",
  default: ({
    src,
    onLoad,
    onError,
    className,
  }: {
    src: string | null;
    onLoad?: () => void;
    onError?: () => void;
    className?: string;
  }) =>
    src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        className={className}
        onLoad={onLoad}
        onError={onError}
      />
    ) : (
      <div data-testid="no-image" />
    ),
}));

vi.mock("@/utils/movieHelpers", () => ({
  getImageUrl: (path: string | null) =>
    path ? `https://img.example.com/${path}` : "",
}));

describe("PersonCard image skeleton", () => {
  it("shows skeleton until image finishes loading and removes it onLoad", () => {
    const { container } = render(
      <PersonCard
        person={{
          id: "1",
          slug: "sara-retali",
          name: "Sara Retali",
          verified: true,
          profile: "persons/sara.jpg",
        }}
        index={0}
        eagerLoadCount={14}
        onPersonClick={vi.fn()}
        warmPerson={vi.fn()}
        cancelWarm={vi.fn()}
      />,
    );

    const skeleton = container.querySelector('span[aria-hidden="true"]');
    expect(skeleton).not.toBeNull();

    const img = container.querySelector("img")!;
    expect(img.className).toContain("opacity-0");

    fireEvent.load(img);

    expect(container.querySelector('span[aria-hidden="true"]')).toBeNull();
    expect(img.className).toContain("opacity-100");
  });

  it("clears skeleton when image errors", () => {
    const { container } = render(
      <PersonCard
        person={{
          id: "2",
          slug: "julie-cash",
          name: "Julie Cash",
          verified: true,
          profile: "persons/julie.jpg",
        }}
        index={1}
        eagerLoadCount={14}
        onPersonClick={vi.fn()}
        warmPerson={vi.fn()}
        cancelWarm={vi.fn()}
      />,
    );

    const img = container.querySelector("img")!;
    fireEvent.error(img);

    expect(container.querySelector('span[aria-hidden="true"]')).toBeNull();
  });

  it("does not show image skeleton when profile is missing", () => {
    const { container } = render(
      <PersonCard
        person={{
          id: "3",
          slug: "no-pic",
          name: "No Pic",
          verified: false,
          profile: null,
        }}
        index={2}
        eagerLoadCount={14}
        onPersonClick={vi.fn()}
        warmPerson={vi.fn()}
        cancelWarm={vi.fn()}
      />,
    );

    expect(screen.getByTestId("no-image")).toBeInTheDocument();
    expect(container.querySelector('span[aria-hidden="true"]')).toBeNull();
  });
});
