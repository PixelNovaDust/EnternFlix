import { describe, expect, it } from "vitest";
import {
  extractContentItems,
  normalizeBanner,
  normalizeContent,
} from "./contentAdapter";

describe("public content adapter", () => {
  it("normalizes a detail response using the numeric id and slug", () => {
    const result = normalizeContent({
      id: 241851966339,
      slug: "brazzers-exxxtra-after-hours",
      title: "Brazzers Exxxtra: After Hours",
      backdropPath: "/seed/content/after-hours/backdrop.jpg",
      assets: [
        {
          type: "TRAILER",
          keys: [
            {
              title: "trailer.mp4",
              value: "/seed/content/after-hours/trailer.mp4",
            },
          ],
        },
      ],
      casts: ["Natasha Nice"],
      genre: ["Gonzo", "Feature"],
      studios: ["Brazzers"],
      contentRating: "RESTRICTED_ADULT_21_PLUS",
      contentType: "SCENE",
    });

    expect(result).toMatchObject({
      id: "241851966339",
      slug: "brazzers-exxxtra-after-hours",
      backdropPath: "/seed/content/after-hours/backdrop.jpg",
      assetUrl: "/seed/content/after-hours/trailer.mp4",
      casts: [{ id: "natasha-nice", name: "Natasha Nice" }],
      genres: [
        { id: "gonzo", name: "Gonzo" },
        { id: "feature", name: "Feature" },
      ],
      studios: [{ id: "brazzers", name: "Brazzers" }],
      contentType: "SCENE",
    });
  });

  it("maps discover id, slug, backdrop and assets from the flat payload", () => {
    const results = extractContentItems([
      {
        id: 241851966340,
        slug: "brazzers-dirty-masseur",
        title: "Brazzers: Dirty Masseur",
        backdrop: "/seed/content/dirty-masseur/backdrop.jpg",
        assets: [
          {
            type: "CLIP",
            keys: [
              {
                title: "clip-main.mp4",
                value: "/seed/content/dirty-masseur/clip-main.mp4",
              },
            ],
          },
        ],
        contentType: "SCENE",
      },
    ]);

    expect(results).toEqual([
      expect.objectContaining({
        id: "241851966340",
        slug: "brazzers-dirty-masseur",
        backdropPath: "/seed/content/dirty-masseur/backdrop.jpg",
        assetUrl: "/seed/content/dirty-masseur/clip-main.mp4",
      }),
    ]);
  });

  it("accepts TRAILER, CLIP, and BTS catalog types", () => {
    expect(normalizeContent({ id: 1, contentType: "TRAILER" }).contentType).toBe(
      "TRAILER",
    );
    expect(normalizeContent({ id: 2, contentType: "CLIP" }).contentType).toBe(
      "CLIP",
    );
    expect(normalizeContent({ id: 3, contentType: "BTS" }).contentType).toBe(
      "BTS",
    );
  });

  it("returns an empty list for a missing payload", () => {
    expect(extractContentItems(null)).toEqual([]);
  });

  it("normalizes the banner with id, slug, and assets", () => {
    expect(
      normalizeBanner({
        id: 260020537112,
        slug: "featured-title",
        backdrop: "/seed/content/featured/backdrop.jpg",
        title: "Featured Title",
        overview: "Seed banner overview",
        contentType: "MOVIE",
        contentRating: "ADULT_18_PLUS",
        assets: [
          {
            type: "CLIP",
            keys: [
              {
                title: "Trailer - Official",
                value:
                  "movies/260020537112/assets/202612121828/master.m3u8",
              },
            ],
          },
        ],
      }),
    ).toEqual({
      id: "260020537112",
      slug: "featured-title",
      backdropUrl: "/seed/content/featured/backdrop.jpg",
      title: "Featured Title",
      overview: "Seed banner overview",
      contentType: "MOVIE",
      contentRating: "ADULT_18_PLUS",
      assets: [
        {
          type: "CLIP",
          keys: [
            {
              id: "Trailer - Official",
              value: "movies/260020537112/assets/202612121828/master.m3u8",
            },
          ],
        },
      ],
    });
  });
});
