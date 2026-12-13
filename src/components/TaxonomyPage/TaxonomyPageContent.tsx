"use client";

import AppLink from "@/components/UI/AppLink";
import PageLayout from "@/components/Layout/PageLayout";
import MovieGrid from "@/components/UI/MovieGrid";
import { useTaxonomies } from "@/hooks/api/useTaxonomies";
import type { TaxonomySection, TaxonomyType } from "@/types/taxonomy";
import {
  resolveTaxonomyLabel,
  sectionBrowseHref,
  sectionLabel,
} from "@/utils/taxonomy";

interface TaxonomyPageContentProps {
  section: TaxonomySection;
  taxonomyType: TaxonomyType;
  taxonomySlug: string;
}

export default function TaxonomyPageContent({
  section,
  taxonomyType,
  taxonomySlug,
}: TaxonomyPageContentProps) {
  const { data: taxonomies } = useTaxonomies();

  const title = resolveTaxonomyLabel(
    taxonomies?.[taxonomyType],
    taxonomySlug,
  );

  return (
    <PageLayout showBanner={false} reserveTopPaddingWhenNoBanner={false}>
      <section className="relative z-10 pt-16 md:pt-[72px] pb-8 md:pb-12 bg-zinc-900 min-h-screen">
        <div className="sticky top-16 md:top-[72px] z-20 flex min-h-[68px] items-center px-4 sm:px-6 md:px-16 py-3 bg-zinc-900 transition duration-500">
          <div className="flex items-center gap-2 text-white/70 min-w-0">
            <AppLink
              href={sectionBrowseHref(section)}
              className="text-zinc-400 text-[13px] md:text-[16px] font-normal leading-none hover:text-zinc-200 transition-colors shrink-0"
            >
              {sectionLabel(section)}
            </AppLink>
            <span className="text-zinc-400 text-[13px] md:text-[16px] font-normal leading-none shrink-0">
              &gt;
            </span>
            <h1 className="text-white text-lg sm:text-xl md:text-[22px] lg:text-[30px] font-medium leading-none truncate">
              {title}
            </h1>
          </div>
        </div>

        <div className="px-4 sm:px-6 md:px-16">
          <MovieGrid
            movies={[]}
            onMovieClick={() => {}}
            columns={6}
            disableHover={true}
            disableAnimation={true}
            fullWidth={true}
            isLoading={true}
          />
        </div>
      </section>
    </PageLayout>
  );
}
