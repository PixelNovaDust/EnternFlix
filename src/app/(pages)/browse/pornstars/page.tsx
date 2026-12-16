import { Suspense } from "react";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import PornstarsPageContent from "@/components/PornstarsPage/PornstarsPageContent";
import { createPageMetadata } from "@/lib/seo/metadata";
import { createPornstarsServerQueryClient } from "@/lib/query/serverPrefetch";
import { parsePersonListSortFromParams } from "@/constants/personSearchSort";

export const metadata = createPageMetadata({
  title: "Pornstars",
  description:
    "Browse all pornstar profiles on EnternFlix. Discover performers and open their filmographies.",
  path: "/browse/pornstars",
  keywords: ["pornstars", "performers", "cast", "people", "profiles"],
});

type PornstarsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PornstarsPage({ searchParams }: PornstarsPageProps) {
  const resolved = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value) && value[0]) params.set(key, value[0]);
  }
  const { sort, direction } = parsePersonListSortFromParams(params);

  const queryClient = await createPornstarsServerQueryClient("", sort, direction);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense>
        <PornstarsPageContent />
      </Suspense>
    </HydrationBoundary>
  );
}