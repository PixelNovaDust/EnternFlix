import { Suspense } from "react";
import PornstarsPageContent from "@/components/PornstarsPage/PornstarsPageContent";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Pornstars",
  description:
    "Browse all pornstar profiles on EnternFlix. Discover performers and open their filmographies.",
  path: "/browse/pornstars",
  keywords: ["pornstars", "performers", "cast", "people", "profiles"],
});

export default function PornstarsPage() {
  return (
    <Suspense>
      <PornstarsPageContent />
    </Suspense>
  );
}