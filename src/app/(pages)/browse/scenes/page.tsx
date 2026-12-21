import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import MoviesPageContent from "@/components/MoviesPage/MoviesPageContent";
import { createPageMetadata } from "@/lib/seo/metadata";
import {
  createBrowseServerQueryClient,
  prefetchTaxonomies,
} from "@/lib/query/serverPrefetch";

export const metadata = createPageMetadata({
  title: "Scenes",
  description:
    "Discover recently added and latest scenes on EnternFlix.",
  path: "/browse/scenes",
  keywords: ["scenes", "latest scenes", "streaming"],
});

export default async function ScenesPage() {
  const queryClient = await createBrowseServerQueryClient("scene");
  await prefetchTaxonomies(queryClient);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MoviesPageContent
        contentType="scene"
        heroTitle="Discover Featured Scenes"
        heroDescription="Explore recently added and latest scenes."
        movieLists={[
          { title: "Recently Added", hookName: "recentlyAddedScenes" },
          { title: "Latest Scenes", hookName: "latestScenes" },
        ]}
      />
    </HydrationBoundary>
  );
}
