import { describe, expect, it } from "vitest";
import { parseImageQualities, readNextConfigEnv } from "./next.config.env.js";

describe("next.config.env", () => {
  it("parseImageQualities reads csv from env and always merges app qualities", () => {
    expect(parseImageQualities("70,75,90")).toEqual([70, 75, 82, 85, 90, 95]);
    expect(parseImageQualities("75,90")).toEqual([70, 75, 82, 85, 90, 95]);
    expect(parseImageQualities("")).toEqual([70, 75, 82, 85, 90, 95]);
  });

  it("readNextConfigEnv maps NEXT_PUBLIC_* keys", () => {
    const prev = { ...process.env };
    process.env.NEXT_PUBLIC_CUSTOM_API_URL = "https://api.example/v1";
    process.env.NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL = "https://cdn.example/";
    process.env.NEXT_PUBLIC_IMAGE_HOSTS = "a.example,b.example";
    process.env.NEXT_PUBLIC_IMAGE_REMOTE_HOST_WILDCARD = "**.example";
    process.env.NEXT_PUBLIC_CSP_EXTRA_ORIGINS = "https://*.example";

    const env = readNextConfigEnv();
    expect(env.apiUrl).toBe("https://api.example/v1");
    expect(env.imageHosts).toEqual(["a.example", "b.example"]);
    expect(env.imageRemoteHostWildcard).toBe("**.example");
    expect(env.cspExtraOrigins).toEqual(["https://*.example"]);
    expect(env.imageQualities).toEqual([70, 75, 82, 85, 90, 95]);

    process.env = prev;
  });
});