"use client";

import { DialogBannerProps } from "@/types/title";
import DialogVideoSection from "./DialogVideoSection";
import DialogTitleEpisodesSection from "./DialogTitleEpisodesSection";
import DialogInfoSection from "./DialogInfoSection";
import DialogAboutSection from "./DialogAboutSection";
import DialogMetadataSection from "./DialogMetadataSection";
import { getReleaseYear, getContentType } from "@/utils/movieHelpers";
import { TitleDialogPlaybackProvider } from "@/contexts/TitleDialogPlaybackContext";
import { TITLE_DIALOG_BODY_CLASS } from "./titleDialogHeroMetrics";
import { TitleDialogBodySkeleton } from "./titleDialogSkeletonParts";

const DialogBanner: React.FC<DialogBannerProps> = ({
  data,
  mediaType,
  detailLoading = false,
  onClose,
  onExploreClick,
}) => {
  const handleScrollToAbout = () => {
    const aboutSection = document.getElementById("about-section");
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const releaseYear = data ? getReleaseYear(data) : "Unknown";

  const isTV = data ? getContentType(data) === "Episode" : false;
  const numberOfSeasons = data?.numberOfSeasons || 1;

  const casts = data?.casts || [];
  const genres = data?.genres || [];
  const tags = data?.tags || [];
  const moodTags = data?.moodTags || [];

  return (
    <TitleDialogPlaybackProvider movie={data ?? undefined}>
    <div className="bg-zinc-900">
      <DialogVideoSection data={data} onClose={onClose} />

      {detailLoading ? (
        <TitleDialogBodySkeleton />
      ) : (
        <div className={TITLE_DIALOG_BODY_CLASS}>
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2 lg:gap-8">
            <DialogInfoSection
              releaseYear={releaseYear}
              isTV={!!isTV}
              numberOfSeasons={numberOfSeasons}
              overview={data?.overview || ""}
              runtime={data?.runtime}
              contentRating={data?.contentRating}
              movieData={data ?? undefined}
              detailLoading={false}
            />

            <DialogMetadataSection
              casts={casts}
              genres={genres}
              moodTags={moodTags}
              isTV={!!isTV}
              tagline={data?.tagline}
              onExploreClick={onExploreClick}
              onScrollToAbout={handleScrollToAbout}
              detailLoading={false}
            />
          </div>

          <DialogTitleEpisodesSection
            movie={data}
            isSeries={!!isTV}
            contentId={data?.id}
            detailLoading={false}
          />

          <DialogAboutSection
            title={data?.title ?? ""}
            casts={casts}
            genres={genres}
            tags={tags}
            moodTags={moodTags}
            productionCompanies={data?.studios || []}
            contentRating={data?.contentRating}
            releaseDate={data?.releaseDate || data?.firstAirDate}
            auditDate={data?.audit?.createdAt}
            isTV={!!isTV}
            originCountry={data?.originCountry}
            originalLanguage={data?.originalLanguage}
            onExploreClick={onExploreClick}
            movieData={data ?? undefined}
            detailLoading={false}
          />
        </div>
      )}
    </div>
    </TitleDialogPlaybackProvider>
  );
};

export default DialogBanner;
