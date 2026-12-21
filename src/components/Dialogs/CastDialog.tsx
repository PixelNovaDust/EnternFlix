"use client";

import type { CastDialogProps } from "@/types/components";
import BaseDialog from "@/components/UI/BaseDialog";
import { DynamicDialogHeader as DialogHeader } from "@/utils/dynamicImports";
import CastInfo from "./CastInfo";
import { usePerson } from "@/hooks/api/usePerson";
import { isPersonDetailReady } from "@/services/content/personContent";
import { getImageUrl } from "@/utils/movieHelpers";
import { useMemo, useEffect } from "react";
import { siteConfig } from "@/config/site";
import { useDialogActions } from "@/hooks/ui/useDialogManager";
import QueryErrorState from "@/components/UI/QueryErrorState";
import { globalSearchFiltersForMetadata } from "@/utils/metadataExploreFilters";
import type { MetadataExploreKind } from "@/types/search";

export default function CastDialog({
  isOpen,
  castId,
  castName,
  onClose,
  onBack,
  backdropUrl,
  zIndex = 10000,
}: CastDialogProps) {
  const { openSearchExploreDialog } = useDialogActions();
  const { data: personData, isFetching, isError, refetch } = usePerson(castId, isOpen);
  const detailLoading =
    !isError &&
    (Boolean(personData?.seededFromList) ||
      (isFetching && !isPersonDetailReady(personData)));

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

  const handleMetadataExplore = (
    label: string,
    kind: MetadataExploreKind,
    slugHint?: string,
  ) => {
    const filters = globalSearchFiltersForMetadata(label, kind, slugHint);
    openSearchExploreDialog(label, filters, { stack: true, zIndex: 10002 });
  };

  const displayBackdrop = useMemo(() => {
    if (personData?.backdrop) {
      return getImageUrl(personData.backdrop);
    }
    if (personData?.profile) {
      return getImageUrl(personData.profile);
    }
    return backdropUrl;
  }, [personData, backdropUrl]);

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
            isLoading={detailLoading}
            verified={personData?.verified}
            gender={personData?.gender}
            roles={personData?.roles}
          />
          {isError && !isPersonDetailReady(personData) ? (
            <div className="px-6 py-8">
              <QueryErrorState
                message="Could not load performer details right now."
                onRetry={() => void refetch()}
              />
            </div>
          ) : (
            <CastInfo
              castName={castName}
              personData={personData}
              detailLoading={detailLoading}
              onMetadataExplore={handleMetadataExplore}
            />
          )}
        </div>
      )}
    </BaseDialog>
  );
}
