"use client";

import type { CastDialogProps } from "@/types/components";
import BaseDialog from "@/components/UI/BaseDialog";
import { DynamicDialogHeader as DialogHeader } from "@/utils/dynamicImports";
import CastInfo from "./CastInfo";
import { usePerson } from "@/hooks/api/usePerson";
import { getImageUrl } from "@/utils/movieHelpers";
import { useMemo, useEffect } from "react";
import { siteConfig } from "@/config/site";

export default function CastDialog({
  isOpen,
  castId,
  castName,
  onClose,
  onBack,
  backdropUrl,
  zIndex = 10000,
}: CastDialogProps) {
  const { data: personData } = usePerson(castId, isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const originalTitle = document.title;

    if (castName) {
      document.title = `${castName} | ${siteConfig.name}`;
    }

    return () => {
      document.title = originalTitle;
    };
  }, [isOpen, castName]);

  const displayBackdrop = useMemo(() => {
    return personData?.backdrop
      ? getImageUrl(personData.backdrop, "original")
      : personData?.profile
        ? getImageUrl(personData.profile, "original")
        : backdropUrl;
  }, [personData?.backdrop, personData?.profile, backdropUrl]);

  return (
    <BaseDialog
      isOpen={isOpen}
      onClose={onClose}
      onBack={onBack}
      zIndex={zIndex}
      ariaLabel={`About ${castName}`}
      className="w-[95vw] sm:w-[90vw] md:w-[85vw] lg:w-[75vw] max-w-[1200px]"
    >
      {({ handleClose, handleBack }) => (
        <div className="relative">
          <DialogHeader
            title={castName}
            onClose={handleClose}
            onBack={handleBack}
            showBackButton={!!onBack}
            backdropUrl={displayBackdrop}
            variant="cast"
            subtitle="Movies & TV Shows"
            isLoading={!personData}
            verified={personData?.verified}
            gender={personData?.gender}
            roles={personData?.roles}
          />
          <CastInfo castName={castName} personData={personData} />
        </div>
      )}
    </BaseDialog>
  );
}
