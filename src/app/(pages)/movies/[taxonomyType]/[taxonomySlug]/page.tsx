import TaxonomyPageContent from "@/components/TaxonomyPage/TaxonomyPageContent";
import { createPageMetadata } from "@/lib/seo/metadata";
import { JsonLd, buildCollectionPageJsonLd } from "@/lib/seo/jsonLd";
import { isTaxonomyType, resolveTaxonomyLabel } from "@/utils/taxonomy";
import { notFound } from "next/navigation";

interface TaxonomyRouteProps {
  params: Promise<{ taxonomyType: string; taxonomySlug: string }>;
}

export async function generateMetadata({ params }: TaxonomyRouteProps) {
  const { taxonomyType, taxonomySlug } = await params;
  if (!isTaxonomyType(taxonomyType)) {
    return createPageMetadata({
      title: "Not Found",
      description: "Taxonomy not found",
      path: `/movies/${taxonomyType}/${taxonomySlug}`,
    });
  }

  const label = resolveTaxonomyLabel(undefined, taxonomySlug);
  return createPageMetadata({
    title: label,
    description: `Browse ${label} titles on EnternFlix.`,
    path: `/movies/${taxonomyType}/${taxonomySlug}`,
    keywords: [label.toLowerCase(), taxonomyType],
  });
}

export default async function MoviesTaxonomyPage({
  params,
}: TaxonomyRouteProps) {
  const { taxonomyType, taxonomySlug } = await params;
  if (!isTaxonomyType(taxonomyType)) notFound();

  const label = resolveTaxonomyLabel(undefined, taxonomySlug);
  const jsonLd = buildCollectionPageJsonLd({
    name: label,
    description: `Browse ${label} on EnternFlix.`,
    path: `/movies/${taxonomyType}/${taxonomySlug}`,
  });

  return (
    <>
      <JsonLd data={jsonLd} id="taxonomy-collection-jsonld" />
      <TaxonomyPageContent
        section="movies"
        taxonomyType={taxonomyType}
        taxonomySlug={taxonomySlug}
      />
    </>
  );
}
