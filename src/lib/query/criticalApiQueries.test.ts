import { describe, it, expect } from "vitest";
import {
  isCriticalQueryKey,
  shouldSyncCriticalApiErrorOnCacheEvent,
} from "./criticalApiQueries";
import { queryKeys } from "./queryKeys";

const watchTarget = {
  contentType: "scene",
  contentId: "c1",
  seasonId: null as string | null,
  episodeId: null as string | null,
};

describe("isCriticalQueryKey", () => {
  it("treats banner and discover as critical", () => {
    expect(isCriticalQueryKey(queryKeys.banner("all"), "/browse", null)).toBe(
      true,
    );
    expect(
      isCriticalQueryKey(queryKeys.discover("latest", "movie"), "/browse", null),
    ).toBe(true);
  });

  it("ignores title, search, and infinite discover", () => {
    expect(isCriticalQueryKey(queryKeys.title("1"), "/browse", null)).toBe(
      false,
    );
    expect(
      isCriticalQueryKey(queryKeys.search("abc"), "/browse", null),
    ).toBe(false);
    expect(
      isCriticalQueryKey(
        queryKeys.discoverInfinite("latest", "movie", "alpha_asc"),
        "/browse",
        null,
      ),
    ).toBe(false);
  });

  it("scopes playback to the active watch URL", () => {
    const playbackKey = queryKeys.playback("scene", "c1", null, null);
    expect(isCriticalQueryKey(playbackKey, "/watch", watchTarget)).toBe(true);
    expect(
      isCriticalQueryKey(
        queryKeys.playback("scene", "other", null, null),
        "/watch",
        watchTarget,
      ),
    ).toBe(false);
    expect(isCriticalQueryKey(playbackKey, "/browse", null)).toBe(false);
  });
});

describe("shouldSyncCriticalApiErrorOnCacheEvent", () => {
  it("skips observer-only cache notifications", () => {
    expect(
      shouldSyncCriticalApiErrorOnCacheEvent(
        { type: "observerResultsUpdated" },
        "/browse",
        null,
      ),
    ).toBe(false);
  });

  it("syncs when a critical query is updated", () => {
    expect(
      shouldSyncCriticalApiErrorOnCacheEvent(
        {
          type: "updated",
          query: {
            queryKey: queryKeys.banner("all"),
          } as never,
        },
        "/browse",
        null,
      ),
    ).toBe(true);
  });

  it("ignores non-critical query updates", () => {
    expect(
      shouldSyncCriticalApiErrorOnCacheEvent(
        {
          type: "updated",
          query: {
            queryKey: queryKeys.discoverInfinite("latest", "movie", ""),
          } as never,
        },
        "/browse",
        null,
      ),
    ).toBe(false);
  });
});