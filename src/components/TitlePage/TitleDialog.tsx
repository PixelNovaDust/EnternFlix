"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useTitle } from "@/hooks/api/useTitle";
import { useRouter } from "next/navigation";
import DialogBanner from "./DialogBanner";
import InfoDialog from "@/components/Dialogs/InfoDialog";
import { TitleDialogProps } from "@/types/components";
import { siteConfig } from "@/config/site";
import { toast } from "sonner";
import { findPersonByName } from "@/services/content/personLookup";
import { sbpTypeToBrowseSlug } from "@/constants/contentTypes";
import { buildTaxonomyPath, sectionFromContentType } from "@/utils/taxonomy";
import type { TaxonomyType } from "@/types/taxonomy";

export default function TitleDialog({
  isOpen,
  titleId,
  onClose,
  onBack,
  onOpenCastDialog,
}: TitleDialogProps) {
  const [shouldFetchData, setShouldFetchData] = useState(false);
  const { data, error } = useTitle(titleId, shouldFetchData);
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) return;

    const originalTitle = document.title;

    if (data?.content?.title) {
      document.title = `${data.content.title} | ${siteConfig.name}`;
    }

    return () => {
      document.title = originalTitle;
    };
  }, [isOpen, data?.content?.title]);

  const handleExploreClick = useCallback(
    (
      idOrName: string,
      title: string,
      isCast?: boolean,
      taxonomyType: TaxonomyType = "genres",
    ) => {
      if (isCast && onOpenCastDialog) {

        findPersonByName(title)
          .then((person) => {
            if (!person) {
              toast.info(`No profile found for ${title}.`);
              return;
            }
            onOpenCastDialog(person.id, person.name, undefined, 10001);
          })
          .catch(() => toast.error(`Unable to open ${title}.`));
        return;
      }

      const contentType = data?.content?.contentType;
      const section = contentType
        ? sectionFromContentType(sbpTypeToBrowseSlug(contentType))
        : "movies";

      router.push(buildTaxonomyPath(section, taxonomyType, title || idOrName));
      onClose();
    },
    [onOpenCastDialog, router, onClose, data?.content?.contentType],
  );

  useEffect(() => {
    if (isOpen) {

      const fetchTimer = setTimeout(() => {
        setShouldFetchData(true);
      }, 500);

      return () => clearTimeout(fetchTimer);
    } else {

      setShouldFetchData(false);
    }
  }, [isOpen]);

  return (
    <InfoDialog isOpen={isOpen} onClose={onClose} onBack={onBack} zIndex={9999}>
      {({ handleClose, handleBack }) => {
        const requestClose = onBack ? handleBack : handleClose;

        if (error) {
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
                  {error instanceof Error ? error.message : "Content not found"}
                </p>
              </div>
            </div>
          );
        }

        if (!data) {
          return null;
        }

        return (
          <div className="relative transition-all duration-300 ease-in-out">
            <DialogBanner
              data={data.content}
              mediaType={data.mediaType}
              onClose={requestClose}
              onExploreClick={handleExploreClick}
            />
          </div>
        );
      }}
    </InfoDialog>
  );
}
