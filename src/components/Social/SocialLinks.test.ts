import { describe, expect, it } from "vitest";
import { buildProfileUrl, getPlatformIcon } from "./SocialLinks";
import type { SocialPlatform } from "@/types/social";

const platform = (overrides: Partial<SocialPlatform> = {}): SocialPlatform => ({
  id: "1",
  slug: "x",
  name: "X",
  baseUrl: "https://x.com",
  logo: null,
  svg: null,
  ...overrides,
});

describe("SocialLinks helpers", () => {
  it("builds a profile URL from the platform base URL and username", () => {
    expect(buildProfileUrl("https://x.com", "@natasha")).toBe(
      "https://x.com/natasha",
    );
  });

  it("rejects unsafe platform protocols", () => {
    expect(buildProfileUrl("javascript:alert(1)", "user")).toBeNull();
  });

  it("prefers the logo (url, data URI or base64) over the inline svg", () => {
    expect(
      getPlatformIcon(
        platform({ logo: "https://cdn/logo.png", svg: "<svg />" }),
      ),
    ).toBe("https://cdn/logo.png");
    expect(
      getPlatformIcon(platform({ logo: "data:image/png;base64,AA" })),
    ).toBe("data:image/png;base64,AA");
    expect(getPlatformIcon(platform({ logo: "base64-logo" }))).toBe(
      "data:image/png;base64,base64-logo",
    );
    expect(getPlatformIcon(platform({ svg: "<svg />" }))).toContain(
      "data:image/svg+xml",
    );
    expect(getPlatformIcon(platform())).toBeNull();
  });
});
