import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import Home from "@/components/Home/Home";
import { createPageMetadata } from "@/lib/seo/metadata";
import { createBrowseServerQueryClient } from "@/lib/query/serverPrefetch";

export const metadata = createPageMetadata({
  title: "Home",
  description:
    "Discover unlimited movies, TV shows, and anime on EnternFlix. Watch trending content, explore new releases, and stream your favorite entertainment.",
  path: "/browse",
  keywords: [
    "browse",
    "streaming",
    "movies",
    "tv shows",
    "anime",
    "trending",
    "new releases",
  ],
});

export default async function BrowsePage() {
  const queryClient = await createBrowseServerQueryClient("all");

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Home />
    </HydrationBoundary>
  );
}
