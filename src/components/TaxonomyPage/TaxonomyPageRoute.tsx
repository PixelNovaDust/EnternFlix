import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import TaxonomyPageContent from "@/components/TaxonomyPage/TaxonomyPageContent";
import { JsonLd, buildCollectionPageJsonLd } from "@/lib/seo/jsonLd";
import { prefetchTaxonomies } from "@/lib/query/serverPrefetch";
import { resolveTaxonomyLabel } from "@/utils/taxonomy";
import type { TaxonomySection, TaxonomyType } from "@/types/taxonomy";

interface TaxonomyPageRouteProps {
  section: TaxonomySection;
  taxonomyType: TaxonomyType;
  taxonomySlug: string;
  pathPrefix: "movies" | "tv" | "scenes";
}

export default async function TaxonomyPageRoute({
  section,
  taxonomyType,
  taxonomySlug,
  pathPrefix,
}: TaxonomyPageRouteProps) {
  const queryClient = new QueryClient();
  await prefetchTaxonomies(queryClient);

  const label = resolveTaxonomyLabel(undefined, taxonomySlug);
  const jsonLd = buildCollectionPageJsonLd({
    name: label,
    description: `Browse ${label} on EnternFlix.`,
    path: `/${pathPrefix}/${taxonomyType}/${taxonomySlug}`,
  });

  return (
    <>
      <JsonLd data={jsonLd} id="taxonomy-collection-jsonld" />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <TaxonomyPageContent
          section={section}
          taxonomyType={taxonomyType}
          taxonomySlug={taxonomySlug}
        />
      </HydrationBoundary>
    </>
  );
}