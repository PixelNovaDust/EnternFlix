import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import MoviesPageContent from "@/components/MoviesPage/MoviesPageContent";
import { createPageMetadata } from "@/lib/seo/metadata";
import { prefetchContentPage } from "@/lib/query/serverPrefetch";

export const metadata = createPageMetadata({
  title: "Scenes",
  description:
    "Discover recently added and latest scenes on EnternFlix.",
  path: "/browse/scenes",
  keywords: ["scenes", "latest scenes", "streaming"],
});

export default async function ScenesPage() {
  const queryClient = new QueryClient();
  await prefetchContentPage(queryClient, "scene");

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
