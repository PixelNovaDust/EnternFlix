"use client";

import React, { useEffect, useCallback } from "react";
import { useTitle } from "@/hooks/api/useTitle";
import { isTitleDetailReady } from "@/lib/query/seedTitleCache";
import DialogBanner from "./DialogBanner";
import InfoDialog from "@/components/Dialogs/InfoDialog";
import { TitleDialogProps } from "@/types/components";
import { siteConfig } from "@/config/site";
import { toast } from "sonner";
import { findPersonByName } from "@/services/content/personLookup";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import { globalSearchFiltersForMetadata } from "@/utils/metadataExploreFilters";
import type { MetadataExploreKind } from "@/types/search";
import { getImageUrl } from "@/utils/movieHelpers";
import {
  TitleDialogBodySkeleton,
  TitleDialogHeroSkeleton,
} from "./titleDialogSkeletonParts";
import { getUserFriendlyErrorMessage } from "@/utils/errorHelpers";

function TitleDialogLoadingView({ onClose }: { onClose?: () => void }) {
  return (
    <div
      className="bg-zinc-900 w-full min-h-[28rem]"
      aria-busy="true"
      aria-label="Loading title"
    >
      <TitleDialogHeroSkeleton onClose={onClose} />
      <TitleDialogBodySkeleton />
    </div>
  );
}

export default function TitleDialog({
  isOpen,
  titleId,
  onClose,
  onBack,
  onMovieChange,
  onOpenCastDialog,
}: TitleDialogProps) {
  const { data, error, isPending } = useTitle(titleId, isOpen);
  const { openSearchExploreDialog } = useDialogActions();

  useEffect(() => {
    if (!isOpen) return;

    const originalTitle = document.title;

    if (isTitleDetailReady(data) && data.content.title) {
      document.title = `${data.content.title} | ${siteConfig.name}`;
    }

    return () => {
      document.title = originalTitle;
    };
  }, [isOpen, data]);

  const handleExploreClick = useCallback(
    (
      slugOrId: string,
      label: string,
      isCast?: boolean,
      kind: MetadataExploreKind = "genres",
    ) => {
      if (isCast) {
        if (!onOpenCastDialog) return;
        void findPersonByName(label)
          .then((person) => {
            if (!person) {
              toast.info(`No profile found for ${label}.`);
              return;
            }
            onOpenCastDialog(
              person.id,
              person.name,
              getImageUrl(person.profile ?? null) || undefined,
              10001,
            );
          })
          .catch(() => toast.error(`Unable to open ${label}.`));
        return;
      }

      const filters = globalSearchFiltersForMetadata(label, kind, slugOrId);
      openSearchExploreDialog(label, filters, { stack: true, zIndex: 10001 });
    },
    [onOpenCastDialog, openSearchExploreDialog],
  );

  return (
    <InfoDialog isOpen={isOpen} onClose={onClose} onBack={onBack} zIndex={9999}>
      {({ handleClose, handleBack }) => {
        const requestClose = onBack ? handleBack : handleClose;

        const displayContent = data?.content;

        if (error && !displayContent) {
          return (
            <div className="relative flex items-center justify-center h-96">
              <button
                type="button"
                onClick={requestClose}
                className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white hover:text-gray-300 transition-colors p-1.5 sm:p-2 bg-black/30 rounded-full backdrop-blur-sm z-50"
                aria-label="Close dialog"
              >
                <svg
                  className="w-5 h-5 sm:w-6 sm:h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <div className="text-center">
                <h1 className="text-2xl text-white mb-4">Oops!</h1>
                <p className="text-gray-400">
                  {getUserFriendlyErrorMessage(error)}
                </p>
              </div>
            </div>
          );
        }

        if (displayContent) {
          return (
            <div className="relative transition-all duration-500 ease-in-out">
              <DialogBanner
                data={displayContent}
                mediaType={data!.mediaType}
                detailLoading={!isTitleDetailReady(data)}
                onClose={requestClose}
                onExploreClick={handleExploreClick}
                onTitleSelect={onMovieChange}
              />
            </div>
          );
        }

        if (isPending) {
          return <TitleDialogLoadingView onClose={requestClose} />;
        }

        return <TitleDialogLoadingView onClose={requestClose} />;
      }}
    </InfoDialog>
  );
}