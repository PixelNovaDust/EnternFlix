import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NavbarSearch from "./NavbarSearch";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/browse",
}));

describe("NavbarSearch", () => {
  beforeEach(() => {
    push.mockReset();
  });

  it("does not search or navigate automatically while typing", () => {
    render(<NavbarSearch />);

    fireEvent.click(screen.getByRole("button", { name: "Open search" }));
    const input = screen.getByLabelText("Search titles and performers");

    fireEvent.change(input, { target: { value: "Sara Retali" } });

    expect(push).not.toHaveBeenCalled();
  });

  it("navigates to search results only when the user submits search", () => {
    render(<NavbarSearch />);

    fireEvent.click(screen.getByRole("button", { name: "Open search" }));
    const input = screen.getByLabelText("Search titles and performers");

    fireEvent.change(input, { target: { value: "  Sara Retali  " } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith("/browse/search?q=Sara+Retali");
  });

  it("does not submit when query is shorter than minimum length", () => {
    render(<NavbarSearch />);

    fireEvent.click(screen.getByRole("button", { name: "Open search" }));
    const input = screen.getByLabelText("Search titles and performers");

    fireEvent.change(input, { target: { value: "a" } });
    const searchBtn = screen.getByRole("button", { name: "Search" });
    expect(searchBtn).toBeDisabled();

    fireEvent.submit(input.closest("form")!);
    expect(push).not.toHaveBeenCalled();
  });
});
