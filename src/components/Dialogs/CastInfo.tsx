"use client";

import SocialLinks from "@/components/Social/SocialLinks";
import type { PersonDetailData } from "@/services/content/personContent";
import { useMemo, memo } from "react";
import { socialAccountsFromPerson } from "@/services/content/personSocialAccounts";
import {
  TitleDialogAboutBodySkeleton,
  TitleDialogMetadataSkeleton,
  TitleDialogOverviewSkeleton,
} from "@/components/TitlePage/titleDialogSkeletonParts";
import { CAST_DIALOG_BODY_CLASS } from "@/components/TitlePage/titleDialogHeroMetrics";
import type { MetadataExploreKind } from "@/types/search";
import {
  omitPornstarLabel,
  slugForMetadataLabel,
} from "@/utils/metadataExploreFilters";

interface CastInfoProps {
  castName: string;
  personData?: PersonDetailData;
  detailLoading?: boolean;
  onMetadataExplore?: (
    label: string,
    kind: MetadataExploreKind,
    slugHint?: string,
  ) => void;
}

function metadataButtonProps(
  label: string,
  kind: MetadataExploreKind,
  onMetadataExplore?: CastInfoProps["onMetadataExplore"],
  slugHint?: string,
  ariaLabel?: string,
) {
  if (!onMetadataExplore) {
    return { type: "button" as const, className: "" };
  }
  return {
    type: "button" as const,
    onClick: () => onMetadataExplore(label, kind, slugHint),
    className:
      "hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors",
    "aria-label": ariaLabel ?? `Explore ${label}`,
  };
}

function CastInfo({
  castName,
  personData,
  detailLoading = false,
  onMetadataExplore,
}: CastInfoProps) {
  const handleScrollToAbout = useMemo(
    () => () => {
      const aboutSection = document.getElementById("about-section");
      if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: "smooth" });
      }
    },
    [],
  );

  const formatDate = useMemo(
    () => (date?: string) => {
      if (!date) return null;
      const dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) return null;
      return dateObj.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "2-digit",
      });
    },
    [],
  );

  const formattedBirthDate = useMemo(
    () => (personData?.birthDate ? formatDate(personData.birthDate) : null),
    [personData, formatDate],
  );

  const socialAccounts = useMemo(
    () => socialAccountsFromPerson(personData),
    [personData],
  );
  const socialPending =
    detailLoading && socialAccounts.length === 0 && Boolean(personData);

  if (!personData && !detailLoading) {
    return null;
  }

  if (!personData && detailLoading) {
    return (
      <div className="relative -mt-px bg-zinc-900">
        <div className={CAST_DIALOG_BODY_CLASS}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <TitleDialogOverviewSkeleton />
            <TitleDialogMetadataSkeleton />
          </div>
          <div className="mt-12">
            <h2 className="text-white/80 text-lg sm:text-xl mb-4 sm:mb-6">
              About{" "}
              <span className="font-medium text-xl sm:text-2xl">{castName}</span>
            </h2>
            <TitleDialogAboutBodySkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (!personData) {
    return null;
  }

  const displayRoles = omitPornstarLabel(personData.roles ?? []);
  const displayTags = omitPornstarLabel(personData.tags ?? []);

  const bioPending = detailLoading && !personData.bio?.trim();
  const sidebarEmpty =
    detailLoading &&
    !personData.aliases?.length &&
    !personData.careerStatus &&
    !(personData.debutYear ?? personData.career?.startYear) &&
    !personData.tags?.length;

  return (
    <>
      <div className="relative -mt-px bg-zinc-900">
          <div className={CAST_DIALOG_BODY_CLASS}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {bioPending ? (
                <TitleDialogOverviewSkeleton />
              ) : personData.bio ? (
                <div>
                  <p className="text-white/80 text-xs sm:text-sm md:text-[15px] leading-relaxed">
                    {personData.bio}
                  </p>
                </div>
              ) : null}

              <div className="space-y-1.5 sm:space-y-2">
                {sidebarEmpty ? <TitleDialogMetadataSkeleton /> : null}
                {personData.aliases && personData.aliases.length > 0 && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Also Known As: </span>
                    <span className="text-white/80">
                      {personData.aliases.slice(0, 4).map((alias, index) => (
                        <span key={alias}>
                          {alias}
                          {index <
                            Math.min(personData.aliases!.length, 4) - 1 && ", "}
                        </span>
                      ))}
                      {personData.aliases.length > 4 && (
                        <>
                          {", "}
                          <button
                            onClick={handleScrollToAbout}
                            className="italic hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors"
                          >
                            more
                          </button>
                        </>
                      )}
                    </span>
                  </div>
                )}

                {personData.careerStatus && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Career Status: </span>
                    <span className="text-white/80">
                      {personData.careerStatus}
                    </span>
                  </div>
                )}

                {(personData.debutYear ?? personData.career?.startYear) && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Debut Year: </span>
                    <span className="text-white/80">
                      {personData.debutYear ?? personData.career?.startYear}
                    </span>
                  </div>
                )}

                {personData.career?.previousProfession && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Previous Profession: </span>
                    <span className="text-white/80">
                      {personData.career.previousProfession}
                    </span>
                  </div>
                )}

                {personData.career?.knownFor &&
                  personData.career.knownFor.length > 0 && (
                    <div className="text-xs sm:text-sm">
                      <span className="text-gray-400">Known For: </span>
                      <span className="text-white/80">
                        {personData.career.knownFor
                          .slice(0, 5)
                          .map((title, index, slice) => (
                            <span key={title}>
                              <button
                                {...metadataButtonProps(
                                  title,
                                  "known-for",
                                  onMetadataExplore,
                                  slugForMetadataLabel(title),
                                  `Explore titles matching ${title}`,
                                )}
                              >
                                {title}
                              </button>
                              {index < slice.length - 1 && ", "}
                            </span>
                          ))}
                        {personData.career.knownFor.length > 5 && (
                          <>
                            {", "}
                            <button
                              type="button"
                              onClick={handleScrollToAbout}
                              className="italic hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors"
                            >
                              more
                            </button>
                          </>
                        )}
                      </span>
                    </div>
                  )}

                {displayTags.length > 0 && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Tags: </span>
                    <span className="text-white/80">
                      {displayTags.slice(0, 3).join(", ")}
                      {displayTags.length > 3 && (
                        <>
                          {", "}
                          <button
                            type="button"
                            onClick={handleScrollToAbout}
                            className="italic hover:underline hover:underline-offset-2 cursor-pointer hover:text-white transition-colors"
                          >
                            more
                          </button>
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div id="about-section" className="mt-12">
              <h2 className="text-white/80 text-lg sm:text-xl mb-4 sm:mb-6">
                About{" "}
                <span className="font-medium text-xl sm:text-2xl">
                  {castName}
                </span>
              </h2>

              <div className="space-y-2">
                {detailLoading && personData.seededFromList ? (
                  <TitleDialogAboutBodySkeleton />
                ) : (
                  <>
                {personData.aliases && personData.aliases.length > 0 && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Also Known As: </span>
                    <span className="text-white/80">
                      {personData.aliases.join(", ")}
                    </span>
                  </div>
                )}

                {formattedBirthDate && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Birth Date: </span>
                    <span className="text-white/80">{formattedBirthDate}</span>
                  </div>
                )}

                {personData.birthPlace && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Birth Place: </span>
                    <span className="text-white/80">
                      {personData.birthPlace}
                    </span>
                  </div>
                )}

                {personData.nationality && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Nationality: </span>
                    <span className="text-white/80">
                      {personData.nationality}
                    </span>
                  </div>
                )}

                {personData.height && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Height: </span>
                    <span className="text-white/80">
                      {personData.height} cm
                    </span>
                  </div>
                )}

                {personData.weight && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Weight: </span>
                    <span className="text-white/80">
                      {personData.weight} kg
                    </span>
                  </div>
                )}

                {personData.stageName && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Stage Name: </span>
                    <span className="text-white/80">
                      {personData.stageName}
                    </span>
                  </div>
                )}

                {personData.legalName && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Legal Name: </span>
                    <span className="text-white/80">
                      {personData.legalName}
                    </span>
                  </div>
                )}

                {displayRoles.length > 0 && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Roles: </span>
                    <span className="text-white/80">
                      {displayRoles.join(", ")}
                    </span>
                  </div>
                )}

                {personData.lastActiveYear && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Last Active: </span>
                    <span className="text-white/80">
                      {personData.lastActiveYear}
                    </span>
                  </div>
                )}

                {personData.measurements?.bodyType && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Body Type: </span>
                    <span className="text-white/80">
                      {personData.measurements.bodyType}
                    </span>
                  </div>
                )}

                {(personData.measurements?.bust ||
                  personData.measurements?.waist ||
                  personData.measurements?.hips) && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">
                      {`Measurements${personData.measurements?.unit ? ` (${personData.measurements.unit})` : ""}: `}
                    </span>
                    <span className="text-white/80">
                      {[
                        personData.measurements.bust &&
                          `${personData.measurements.bust}`,
                        personData.measurements.waist &&
                          `${personData.measurements.waist}`,
                        personData.measurements.hips &&
                          `${personData.measurements.hips}`,
                      ]
                        .filter(Boolean)
                        .join("-")}
                    </span>
                  </div>
                )}

                {personData.measurements?.eyeColor && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Eye Color: </span>
                    <span className="text-white/80">
                      {personData.measurements.eyeColor}
                    </span>
                  </div>
                )}

                {personData.measurements?.hairColor && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Hair Color: </span>
                    <span className="text-white/80">
                      {personData.measurements.hairColor}
                    </span>
                  </div>
                )}

                {personData.categories && personData.categories.length > 0 && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Categories: </span>
                    <span className="text-white/80">
                      {personData.categories.map((category, index) => (
                        <span key={category}>
                          <button
                            {...metadataButtonProps(
                              category,
                              "categories",
                              onMetadataExplore,
                              slugForMetadataLabel(category),
                              `Explore category ${category}`,
                            )}
                          >
                            {category}
                          </button>
                          {index < personData.categories!.length - 1 && ", "}
                        </span>
                      ))}
                    </span>
                  </div>
                )}

                {personData.specialties &&
                  personData.specialties.length > 0 && (
                    <div className="text-xs sm:text-sm">
                      <span className="text-gray-400">Specialties: </span>
                      <span className="text-white/80">
                        {personData.specialties.map((specialty, index) => (
                          <span key={specialty}>
                            <button
                              {...metadataButtonProps(
                                specialty,
                                "specialties",
                                onMetadataExplore,
                                slugForMetadataLabel(specialty),
                                `Explore specialty ${specialty}`,
                              )}
                            >
                              {specialty}
                            </button>
                            {index < personData.specialties!.length - 1 && ", "}
                          </span>
                        ))}
                      </span>
                    </div>
                  )}

                {personData.career?.knownFor &&
                  personData.career.knownFor.length > 0 && (
                    <div className="text-xs sm:text-sm">
                      <span className="text-gray-400">Known For: </span>
                      <span className="text-white/80">
                        {personData.career.knownFor.map((title, index) => (
                          <span key={title}>
                            <button
                              {...metadataButtonProps(
                                title,
                                "known-for",
                                onMetadataExplore,
                                slugForMetadataLabel(title),
                                `Explore titles matching ${title}`,
                              )}
                            >
                              {title}
                            </button>
                            {index < personData.career!.knownFor!.length - 1 &&
                              ", "}
                          </span>
                        ))}
                      </span>
                    </div>
                  )}

                {personData.career?.details && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Career: </span>
                    <span className="text-white/80">
                      {personData.career.details}
                    </span>
                  </div>
                )}

                {personData.career?.highlights &&
                  personData.career.highlights.length > 0 && (
                    <div className="text-xs sm:text-sm">
                      <span className="text-gray-400">Career Highlights: </span>
                      <span className="text-white/80">
                        {personData.career.highlights.join(", ")}
                      </span>
                    </div>
                  )}

                {displayTags.length > 0 && (
                  <div className="text-xs sm:text-sm">
                    <span className="text-gray-400">Tags: </span>
                    <span className="text-white/80">{displayTags.join(", ")}</span>
                  </div>
                )}
                  </>
                )}
              </div>
            </div>

            {(socialAccounts.length > 0 || socialPending) && (
              <SocialLinks
                accounts={socialAccounts}
                loading={socialPending}
                className="mt-8"
              />
            )}
          </div>
        </div>
    </>
  );
}

export default memo(CastInfo);
