import { Suspense } from "react";
import SearchPageContent from "@/components/Search/SearchPageContent";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Search",
  description:
    "Search titles and performers on EnternFlix. Find movies, shows, and pornstar profiles.",
  path: "/browse/search",
  keywords: ["search", "titles", "performers", "pornstars", "movies"],
});

export default function BrowseSearchPage() {
  return (
    <Suspense>
      <SearchPageContent />
    </Suspense>
  );
}