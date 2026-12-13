import { describe, expect, it } from "vitest";
import { normalizePerson, normalizePersonListItem } from "./personAdapter";

describe("personAdapter", () => {
  it("keeps the numeric public id as a string alongside the slug", () => {
    expect(
      normalizePersonListItem({
        id: 241851966339,
        slug: "alena-croft",
        name: "Alena Croft",
        verified: true,
        profile: "persons/f03a/profile-91e5c8.jpg",
      }),
    ).toEqual({
      id: "241851966339",
      slug: "alena-croft",
      name: "Alena Croft",
      verified: true,
      profile: "persons/f03a/profile-91e5c8.jpg",
    });
  });

  it("normalizes detail payload ids", () => {
    expect(
      normalizePerson({
        id: 241851966339,
        slug: "alena-croft",
        name: "Alena Croft",
        verified: true,
      }),
    ).toMatchObject({ id: "241851966339", slug: "alena-croft" });
  });
});
