import { describe, expect, it } from "vitest";
import {
  normalizePersonSocialPresence,
  socialAccountsFromPerson,
} from "./personSocialAccounts";

describe("socialAccountsFromPerson", () => {
  it("maps platformSlug accounts", () => {
    expect(
      socialAccountsFromPerson({
        socialPresence: [
          {
            platformSlug: "instagram",
            username: "natasha",
            verified: true,
            available: true,
          },
        ],
      }),
    ).toEqual([
      {
        platformId: undefined,
        platformSlug: "instagram",
        username: "natasha",
        verified: true,
        available: true,
      },
    ]);
  });

  it("falls back to legacy platform field", () => {
    expect(
      socialAccountsFromPerson({
        socialPresence: [
          {
            platform: "X",
            username: "@BeNiceNatasha",
            verified: false,
            available: true,
          },
        ],
      }),
    ).toEqual([
      expect.objectContaining({
        platformSlug: "x",
        username: "@BeNiceNatasha",
      }),
    ]);
  });
});

describe("normalizePersonSocialPresence", () => {
  it("drops invalid rows and normalizes slugs", () => {
    expect(
      normalizePersonSocialPresence([
        { platform: "onlyfans", username: "user", verified: true, available: true },
        { platformSlug: "", username: "x", verified: false, available: true },
      ]),
    ).toEqual([
      {
        platformId: undefined,
        platformSlug: "onlyfans",
        username: "user",
        verified: true,
        available: true,
      },
    ]);
  });
});