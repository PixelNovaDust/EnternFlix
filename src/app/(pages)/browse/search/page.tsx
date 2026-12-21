import { Suspense } from "react";
import { redirect } from "next/navigation";
import SearchPageContent from "@/components/Search/SearchPageContent";
import { isGlobalSearchQueryEnabled } from "@/hooks/api/useGlobalSearch";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Search",
  description:
    "Search titles and performers on EnternFlix. Find movies, shows, and pornstar profiles.",
  path: "/browse/search",
  keywords: ["search", "titles", "performers", "pornstars", "movies"],
  noIndex: true,
});

type BrowseSearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BrowseSearchPage({
  searchParams,
}: BrowseSearchPageProps) {
  const resolved = await searchParams;
  const rawQ = resolved.q;
  const query = (Array.isArray(rawQ) ? rawQ[0] : rawQ ?? "").trim();

  if (!isGlobalSearchQueryEnabled(query)) {
    redirect("/browse");
  }

  return (
    <Suspense>
      <SearchPageContent />
    </Suspense>
  );
}