"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import RemoteImage from "@/components/UI/RemoteImage";
import { useRouter } from "next/navigation";
import PageLayout from "@/components/Layout/PageLayout";
import MovieList from "@/components/MovieList/MovieList";
import { MovieListItem } from "@/types/components";
import { useBanner, useDiscover } from "@/hooks/api/useMovies";
import { useTaxonomies } from "@/hooks/api/useTaxonomies";
import { getImageUrl } from "@/utils/movieHelpers";
import { useDropdown } from "@/hooks/ui/useDropdown";
import { DynamicBannerContent as BannerContent } from "@/utils/dynamicImports";
import {
  TAXONOMY_TYPE_LABELS,
  type TaxonomyType,
} from "@/types/taxonomy";
import { BROWSE_SCOPE_TO_BANNER } from "@/constants/contentTypes";
import {
  buildTaxonomyPath,
  sectionFromContentType,
} from "@/utils/taxonomy";

interface MoviesPageContentProps {
  movieLists: MovieListItem[];
  contentType?: "movie" | "tv" | "scene";
  heroTitle?: string;
  heroDescription?: string;
}

export default function MoviesPageContent({
  movieLists,
  contentType = "movie",
  heroTitle = "Experience Cinema at Home",
  heroDescription = "Watch the latest blockbusters and timeless classics from the comfort of your home.",
}: MoviesPageContentProps) {
  const [isTaxonomiesOpen, setIsTaxonomiesOpen] = useState(false);
  const router = useRouter();

  const bannerContentType = BROWSE_SCOPE_TO_BANNER[contentType];

  const { data: bannerContent } = useBanner(bannerContentType);
  const { data: recentContent } = useDiscover("recent", contentType);
  const { data: latestContent } = useDiscover("latest", contentType);
  const {
    data: taxonomies,
    isLoading: isTaxonomiesLoading,
    isError: isTaxonomiesError,
  } = useTaxonomies();

  useEffect(() => {
    if (!bannerContent?.backdropUrl) return;
    const url = getImageUrl(bannerContent.backdropUrl, "original");
    if (!url) return;
    const img = document.createElement("img");
    img.src = url;
  }, [bannerContent?.backdropUrl]);

  const closeTaxonomies = useCallback(() => {
    setIsTaxonomiesOpen(false);
  }, []);
  const { dropdownRef } = useDropdown(isTaxonomiesOpen, closeTaxonomies);
  const showHeroBanner = true;

  const hasListContent =
    (recentContent?.results?.length ?? 0) > 0 ||
    (latestContent?.results?.length ?? 0) > 0;
  const isContentReady = showHeroBanner || hasListContent;

  const taxonomySections = useMemo(() => {
    const genres = taxonomies?.genres ?? [];
    if (genres.length === 0) return [];
    return [
      {
        type: "genres" as TaxonomyType,
        label: TAXONOMY_TYPE_LABELS.genres,
        values: genres,
      },
    ];
  }, [taxonomies]);

  const showTaxonomySectionTitles = taxonomySections.length > 1;

  const isPageLoading = !recentContent || !latestContent;

  const backdropUrl = bannerContent?.backdropUrl
    ? getImageUrl(bannerContent.backdropUrl, "original")
    : null;

  const pageTitle =
    contentType === "tv"
      ? "TV Shows"
      : contentType === "scene"
        ? "Scenes"
        : "Movies";
  const bannerTitle = heroTitle;
  const bannerDescription = heroDescription;
  const taxonomySection = sectionFromContentType(contentType);

  const handleTaxonomyClick = (type: TaxonomyType, value: string) => {
    setIsTaxonomiesOpen(false);
    router.push(buildTaxonomyPath(taxonomySection, type, value));
  };

  return (
    <PageLayout
      showBanner={false}
      isContentReady={isContentReady}
      reserveTopPaddingWhenNoBanner={false}
    >
      {showHeroBanner && (
        <div className="relative h-[50vh] sm:h-[58vh] md:h-[65vh] -mt-24">
          <RemoteImage
            src={backdropUrl}
            alt={bannerTitle}
            fill
            priority
            loading="eager"
            sizes="100vw"
            className="absolute inset-0 h-full w-full object-cover object-center"
            fallbackClassName="rounded-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />
          <div className="sticky top-16 md:top-[72px] z-40 px-3 sm:px-6 md:px-16 pt-2 pb-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 md:gap-4">
            <h1 className="text-white text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold leading-none">
              {pageTitle}
            </h1>

            {!isTaxonomiesLoading &&
              !isTaxonomiesError &&
              taxonomySections.length > 0 && (
                <div className="relative z-50" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() =>
                      setIsTaxonomiesOpen((current) => !current)
                    }
                    className="flex items-center gap-2 border border-white/70 bg-black/65 px-2.5 py-1.5 text-white font-medium text-[13px] md:text-sm leading-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                    aria-expanded={isTaxonomiesOpen}
                    aria-haspopup="listbox"
                    aria-label="Select genre"
                  >
                    <span>Genre</span>
                    <span className="inline-block h-0 w-0 border-l-[4px] border-r-[4px] border-t-[5px] border-l-transparent border-r-transparent border-t-current" />
                  </button>

                  {isTaxonomiesOpen && (
                    <div
                      role="listbox"
                      className="absolute left-0 top-full mt-1 w-[min(92vw,640px)] max-h-96 overflow-y-auto rounded-[2px] border border-zinc-700 bg-black p-2.5 shadow-2xl z-[60] animate-fadeIn"
                    >
                      <div className="space-y-2">
                        {taxonomySections.map((section) => (
                          <div key={section.type}>
                            {showTaxonomySectionTitles && (
                              <p className="px-2 pb-0.5 text-[11px] uppercase tracking-wide text-zinc-500">
                                {section.label}
                              </p>
                            )}
                            <div className="grid grid-cols-3 gap-x-3 gap-y-0">
                              {section.values.map((value) => (
                                <div
                                  key={`${section.type}-${value}`}
                                  className="px-2 min-w-0"
                                >
                                  <button
                                    type="button"
                                    role="option"
                                    onClick={() =>
                                      handleTaxonomyClick(section.type, value)
                                    }
                                    className="inline w-auto max-w-full truncate text-[12px] md:text-[13px] leading-none text-white/90 hover:text-white hover:underline hover:underline-offset-4 transition-colors focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                                  >
                                    {value}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
          </div>

          <BannerContent
            title={bannerTitle}
            description={bannerDescription}
            showDescription={true}
            showActions={false}
            placement="category"
          />
        </div>
      )}

      <div
        className={`relative z-10 space-y-2 ${isPageLoading ? "-mt-32 md:-mt-40 lg:-mt-48" : "-mt-32 md:-mt-40 lg:-mt-48"}`}
      >
        {movieLists.map((list) => (
          <MovieList
            key={list.hookName}
            title={list.title}
            hookName={list.hookName}
          />
        ))}
      </div>
    </PageLayout>
  );
}
