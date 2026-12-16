import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/env/env", () => ({
  config: {
    customApi: { imageBaseUrl: "https://cdn.example.test/" },
    images: {
      extraHosts: ["images.example.test"],
      remoteHostWildcard: "**.emm4bi8s.dev",
    },
  },
}));

import { isNextImageOptimizable } from "./nextImageSource";

describe("isNextImageOptimizable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows local paths", () => {
    expect(isNextImageOptimizable("/posters/a.jpg")).toBe(true);
  });

  it("allows CDN base and configured hosts", () => {
    expect(isNextImageOptimizable("https://cdn.example.test/movies/a.jpg")).toBe(
      true,
    );
    expect(
      isNextImageOptimizable("https://images.example.test/person.jpg"),
    ).toBe(true);
  });

  it("allows wildcard remote hosts", () => {
    expect(isNextImageOptimizable("https://cdn.emm4bi8s.dev/x.jpg")).toBe(true);
  });

  it("rejects unknown hosts", () => {
    expect(isNextImageOptimizable("https://evil.test/x.jpg")).toBe(false);
  });
});