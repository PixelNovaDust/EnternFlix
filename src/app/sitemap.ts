import type { MetadataRoute } from "next";
import { getAbsoluteUrl } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPaths = [
    "/",
    "/browse",
    "/browse/movies",
    "/browse/tv-shows",
    "/browse/scenes",
    "/browse/pornstars",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: getAbsoluteUrl(path),
    lastModified: now,
    changeFrequency: "daily",
    priority: path === "/" || path === "/browse" ? 1 : 0.7,
  }));

  return staticEntries;
}
