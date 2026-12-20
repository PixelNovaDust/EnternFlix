"use client";

import { DialogAboutSectionProps } from "@/types/title";
import { getContentRatingDescription } from "@/constants/contentRating";
import { getContentRating } from "@/utils/contentHelpers";
import type { Movie } from "@/types/movie";
import { TitleDialogAboutBodySkeleton } from "@/components/TitlePage/titleDialogSkeletonParts";

export default function DialogAboutSection({
  title,
  casts,
  genres,
  tags,
  moodTags,
  productionCompanies,
  contentRating,
  releaseDate,
  auditDate,
  isTV,
  originCountry,
  originalLanguage,
  onExploreClick,
  movieData,
  detailLoading = false,
}: DialogAboutSectionProps) {
  const rating = movieData
    ? getContentRating(movieData)
    : getContentRating({ id: "", backdropPath: null, contentRating });
  const ratingDescription = getContentRatingDescription(
    movieData?.contentRating ?? contentRating,
  );

  const formatReleaseDate = (date?: string) => {
    if (!date) return null;

    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return null;

    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "2-digit",
    };
    return dateObj.toLocaleDateString("en-US", options);
  };

  const formatLanguage = (langCode?: string) => {
    if (!langCode) return null;

    const languageNames = new Intl.DisplayNames(["en"], { type: "language" });
    try {
      return languageNames.of(langCode);
    } catch {
      return langCode.toUpperCase();
    }
  };

  const formatCountries = (countryCodes?: string[]) => {
    if (!countryCodes || countryCodes.length === 0) return null;

    const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    try {
      return countryCodes
        .map((code) => regionNames.of(code.toUpperCase()))
        .filter(Boolean)
        .join(", ");
    } catch {
      return countryCodes.join(", ");
    }
  };

  const formattedDate = releaseDate ? formatReleaseDate(releaseDate) : null;
  const formattedLanguage = formatLanguage(originalLanguage);
  const formattedCountries = formatCountries(originCountry);

  const aboutBodyPending =
    detailLoading &&
    !formattedDate &&
    !formattedLanguage &&
    !formattedCountries &&
    productionCompanies.length === 0 &&
    casts.length === 0 &&
    genres.length === 0 &&
    tags.length === 0 &&
    moodTags.length === 0;

  return (
    <div id="about-section" className="mt-6 sm:mt-8 lg:mt-12">
      <h2 className="text-white/80 text-lg sm:text-xl mb-4 sm:mb-6">
        About <span className="font-medium text-xl sm:text-2xl">{title}</span>
      </h2>

      <div className="space-y-2">
        {aboutBodyPending ? (
          <TitleDialogAboutBodySkeleton />
        ) : (
          <>
        {formattedDate && (
          <div className="text-xs sm:text-sm">
            <span className="text-gray-400">Release Date: </span>
            <span className="text-white/80">{formattedDate}</span>
          </div>
        )}

        {formattedLanguage && (
          <div className="text-xs sm:text-sm">
            <span className="text-gray-400">Original Language: </span>
            <span className="text-white/80">{formattedLanguage}</span>
          </div>
        )}

        {formattedCountries && (
          <div className="text-xs sm:text-sm">
            <span className="text-gray-400">Origin Country: </span>
            <span className="text-white/80">{formattedCountries}</span>
          </div>
        )}

        {productionCompanies && productionCompanies.length > 0 && (
          <div className="text-xs sm:text-sm">
            <span className="text-gray-400">Studio: </span>
            <span className="text-white/80">
              {productionCompanies.slice(0, 2).map((company, index) => (
                <span key={`${company.id}-${index}`}>
                  <button
                    type="button"
                    onClick={() =>
                      onExploreClick?.(
                        company.id,
                        company.name,
                        false,
                        "studios",
                      )
                    }
                    className="hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors"
                    aria-label={`Explore titles from ${company.name}`}
                  >
                    {company.name}
                  </button>
                  {index < Math.min(productionCompanies.length, 2) - 1 && ", "}
                </span>
              ))}
            </span>
          </div>
        )}

        {casts && casts.length > 0 && (
          <div className="text-xs sm:text-sm">
            <span className="text-gray-400">Cast: </span>
            <span className="text-white/80">
              {casts.map((cast, index) => (
                <span key={`${cast.id}-${index}`}>
                  <button
                    type="button"
                    onClick={() =>
                      onExploreClick?.(cast.id.toString(), cast.name, true)
                    }
                    className="hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors"
                    aria-label={`View profile for ${cast.name}`}
                  >
                    {cast.name}
                  </button>
                  {index < casts.length - 1 && ", "}
                </span>
              ))}
            </span>
          </div>
        )}

        {genres && genres.length > 0 && (
          <div className="text-xs sm:text-sm">
            <span className="text-gray-400">Genres: </span>
            <span className="text-white/80">
              {genres.map((genre, index) => (
                <span key={`${genre.id}-${index}`}>
                  <button
                    type="button"
                    onClick={() =>
                      onExploreClick?.(
                        genre.id.toString(),
                        genre.name,
                        false,
                        "genres",
                      )
                    }
                    className="hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors"
                    aria-label={`Explore titles in genre ${genre.name}`}
                  >
                    {genre.name}
                  </button>
                  {index < genres.length - 1 && ", "}
                </span>
              ))}
            </span>
          </div>
        )}

        {tags && tags.length > 0 && (
          <div className="text-xs sm:text-sm">
            <span className="text-gray-400">Tags: </span>
            <span className="text-white/80">
              {tags.map((tag, index) => (
                <span key={`${tag.id}-${index}`}>
                  <button
                    type="button"
                    onClick={() =>
                      onExploreClick?.(
                        tag.id.toString(),
                        tag.name,
                        false,
                        "tags",
                      )
                    }
                    className="hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors"
                    aria-label={`Explore titles tagged ${tag.name}`}
                  >
                    {tag.name}
                  </button>
                  {index < tags.length - 1 && ", "}
                </span>
              ))}
            </span>
          </div>
        )}

        {moodTags && moodTags.length > 0 && (
          <div className="text-xs sm:text-sm">
            <span className="text-gray-400">
              This {isTV ? "Show" : "Movie"} Is{" "}
            </span>
            <span className="text-white/80">
              {moodTags.map((tag, index) => (
                <span key={`${tag.id}-${index}`}>
                  {tag.name}
                  {index < moodTags.length - 1 && ", "}
                </span>
              ))}
            </span>
          </div>
        )}

        <div className="text-xs sm:text-sm">
          <span className="text-gray-400">Maturity Rating: </span>
          <div className="inline-flex items-center gap-2 mt-1">
            <span className="border border-white/40 px-2 text-[10px] sm:text-xs text-white/80">
              {rating}
            </span>
          </div>
          {ratingDescription && (
            <p className="text-white/90 italic text-[11px] sm:text-xs mt-2 leading-relaxed">
              &ldquo;{ratingDescription}&rdquo;
            </p>
          )}
        </div>
          </>
        )}
      </div>
    </div>
  );
}
