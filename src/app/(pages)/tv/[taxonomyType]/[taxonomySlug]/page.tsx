import { createPageMetadata } from "@/lib/seo/metadata";
import TaxonomyPageRoute from "@/components/TaxonomyPage/TaxonomyPageRoute";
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
      path: `/tv/${taxonomyType}/${taxonomySlug}`,
    });
  }

  const label = resolveTaxonomyLabel(undefined, taxonomySlug);
  return createPageMetadata({
    title: label,
    description: `Browse ${label} titles on EnternFlix.`,
    path: `/tv/${taxonomyType}/${taxonomySlug}`,
    keywords: [label.toLowerCase(), taxonomyType],
  });
}

export default async function TvTaxonomyPage({ params }: TaxonomyRouteProps) {
  const { taxonomyType, taxonomySlug } = await params;
  if (!isTaxonomyType(taxonomyType)) notFound();

  return (
    <TaxonomyPageRoute
      section="tv"
      pathPrefix="tv"
      taxonomyType={taxonomyType}
      taxonomySlug={taxonomySlug}
    />
  );
}