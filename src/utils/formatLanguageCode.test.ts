import { describe, expect, it } from "vitest";
import {
  formatLanguageCode,
  subtitleTrackDisplayName,
} from "./formatLanguageCode";

describe("formatLanguageCode", () => {
  it("expands ISO 639 codes to English names", () => {
    expect(formatLanguageCode("en")).toBe("English");
    expect(formatLanguageCode("es")).toBe("Spanish");
  });
});

describe("subtitleTrackDisplayName", () => {
  it("prefers full name from language code over ISO label", () => {
    expect(
      subtitleTrackDisplayName({
        id: "1",
        label: "en",
        language: "en",
        format: "vtt",
        url: "/x.vtt",
        default: true,
      }),
    ).toBe("English");
  });
});