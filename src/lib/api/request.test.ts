import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/env/env", () => ({
  config: {
    appEnv: "test",
    isProd: false,
    isDev: false,
    isTest: true,
    logLevel: "off",
    http: { timeoutMs: 5000 },
    customApi: {
      baseUrl: "https://api.example.com",
      imageBaseUrl: "https://img.example.com",
    },
    images: { extraHosts: [] },
  },
}));

import requests from "./request";

describe("request URL builders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("public gateway routes", () => {
    it("fetchContentById embeds the numeric id", () => {
      expect(requests.fetchContentById("241851966339")).toBe(
        "contents/241851966339",
      );
      expect(requests.fetchContentById(241851966339)).toBe(
        "contents/241851966339",
      );
    });

    it("fetchTaxonomies uses the public taxonomies endpoint", () => {
      expect(requests.fetchTaxonomies()).toBe("taxonomies");
    });

    it("fetchPersonById embeds the numeric id", () => {
      expect(requests.fetchPersonById("241851966339")).toBe(
        "persons/241851966339",
      );
    });

    it("fetchSocialPlatformById embeds the numeric id", () => {
      expect(requests.fetchSocialPlatformById("241851966340")).toBe(
        "social-platforms/241851966340",
      );
    });

    it("fetchDiscover defaults to latest with page pagination", () => {
      expect(requests.fetchDiscover()).toBe(
        "contents/discover?type=latest&page=1&size=20",
      );
    });

    it("fetchDiscover includes content only for category pages", () => {
      expect(requests.fetchDiscover("recent", "all")).toBe(
        "contents/discover?type=recent&page=1&size=20",
      );
      expect(requests.fetchDiscover("latest", "scene")).toBe(
        "contents/discover?type=latest&page=1&size=20&content=scene",
      );
    });

    it("fetchDiscover uses one-based page pagination", () => {
      expect(requests.fetchDiscover("recent", "all", { page: 2, size: 20 })).toBe(
        "contents/discover?type=recent&page=2&size=20",
      );
    });

    it("fetchBanner omits contentType for the home banner", () => {
      expect(requests.fetchBanner()).toBe("contents/banner");
    });

    it("fetchBanner includes the requested content type", () => {
      expect(requests.fetchBanner("MOVIE")).toBe(
        "contents/banner?contentType=MOVIE",
      );
      expect(requests.fetchBanner("EPISODE")).toBe(
        "contents/banner?contentType=EPISODE",
      );
      expect(requests.fetchBanner("SCENE")).toBe(
        "contents/banner?contentType=SCENE",
      );
    });

    it("fetchPersonsSearch uses the public persons endpoint defaults", () => {
      expect(requests.fetchPersonsSearch("john doe")).toBe(
        "persons/search?q=john+doe&sort=alphabetical&direction=asc&page=1&size=20",
      );
    });

    it("fetchPersonsSearch includes sorting and pagination options", () => {
      expect(
        requests.fetchPersonsSearch("jane", {
          sort: "latest",
          direction: "desc",
          page: 2,
          size: 20,
        }),
      ).toBe(
        "persons/search?q=jane&sort=latest&direction=desc&page=2&size=20",
      );
    });

    it("fetchPersons lists the first 20 people by default", () => {
      expect(requests.fetchPersons()).toBe("persons?page=1&size=20");
    });

    it("fetchPersons includes the requested one-based page", () => {
      expect(requests.fetchPersons({ page: 3, size: 20 })).toBe(
        "persons?page=3&size=20",
      );
    });

    it("fetchPersons adds sort and direction when not default A-Z", () => {
      expect(
        requests.fetchPersons({
          sort: "alphabetical",
          direction: "desc",
        }),
      ).toBe("persons?page=1&size=20&sort=alphabetical&direction=desc");
      expect(
        requests.fetchPersons({ sort: "recent", direction: "desc", page: 1 }),
      ).toBe("persons?page=1&size=20&sort=recent&direction=desc");
    });
  });

  describe("routes without a public gateway endpoint yet", () => {
    it("fetchSearch builds query with defaults", () => {
      expect(requests.fetchSearch("naruto")).toBe(
        "c/search?query=naruto&in=all&sort=recent",
      );
    });

    it("fetchSearch includes explicit pagination options", () => {
      expect(
        requests.fetchSearch("naruto", {
          in: "movie",
          contentPage: 3,
          contentPageSize: 30,
        }),
      ).toBe(
        "c/search?query=naruto&in=movie&sort=recent&contentPage=3&contentPageSize=30",
      );
    });

    it("fetchPlayback uses media path folders for scope", () => {
      expect(requests.fetchPlayback("movie", "m-1")).toBe(
        "playback/movies/m-1",
      );
      expect(requests.fetchPlayback("scene", "s-1")).toBe(
        "playback/scenes/s-1",
      );
      expect(requests.fetchPlayback("tv", "t-1")).toBe("playback/tv/t-1");
      expect(requests.fetchPlayback("MOVIE", "m-2")).toBe(
        "playback/movies/m-2",
      );
    });
  });

  describe("URL encoding (security)", () => {
    it("encodes path-segment ids that contain a slash", () => {

      expect(requests.fetchContentById("a/b")).toBe("contents/a%2Fb");
    });

    it("encodes path-segment ids that contain a question mark", () => {

      expect(requests.fetchPersonById("a?x=1")).toBe("persons/a%3Fx%3D1");
    });

    it("encodes path-segment ids that contain a hash fragment", () => {
      expect(requests.fetchPersonById("a#frag")).toBe("persons/a%23frag");
    });

    it("encodes path-segment ids that contain spaces and unicode", () => {
      expect(requests.fetchContentById("hello world")).toBe(
        "contents/hello%20world",
      );
      expect(requests.fetchContentById("漫画")).toBe(
        "contents/%E6%BC%AB%E7%94%BB",
      );
    });

    it("encodes both type and content for fetchDiscover", () => {

      expect(requests.fetchDiscover("a b", "c&d")).toBe(
        "contents/discover?type=a+b&page=1&size=20&content=c%26d",
      );
    });

    it("encodes both segments for fetchPlayback", () => {
      expect(requests.fetchPlayback("movie", "id with/space")).toBe(
        "playback/movies/id%20with%2Fspace",
      );
    });

    it("encodes search query values", () => {
      expect(requests.fetchSearch("one piece&tv")).toBe(
        "c/search?query=one+piece%26tv&in=all&sort=recent",
      );
    });
  });

  describe("custom backend URL hygiene", () => {
    it("never includes api key in custom backend URLs", () => {
      expect(requests.fetchBanner()).not.toContain("api_key");
      expect(requests.fetchDiscover()).not.toContain("api_key");
    });
  });
});
