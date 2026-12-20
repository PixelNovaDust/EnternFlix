"use client";

import { Suspense, lazy } from "react";
import { DialogRendererProps } from "@/types/components";
import { shouldMountDialogStackEntry } from "@/utils/dialogStackMount";

const ExploreDialog = lazy(() => import("./ExploreDialog"));
const CastDialog = lazy(() => import("./CastDialog"));
const TitleDialog = lazy(() => import("@/components/TitlePage/TitleDialog"));

export default function DialogRenderer({
  dialogStack,
  hasBackNavigation,
  onClose,
  onBack,
  onMovieClick,
  onInfoDialogOpen,
  onOpenCastDialog,
}: DialogRendererProps) {
  const handlePersonFromExplore = (
    personId: string,
    personName: string,
    profileUrl?: string,
  ) => {
    onOpenCastDialog?.(personId, personName, profileUrl, 10002);
  };
  const topIndex = dialogStack.length - 1;

  return (
    <>
      {dialogStack.map((dialog, index) => {
        if (!shouldMountDialogStackEntry(dialog, index, topIndex)) {
          return null;
        }

        const {
          type,
          isOpen,
          title,
          movies,
          castName,
          castId,
          backdropUrl,
          titleId,
          zIndex,
          discoverType,
          discoverContent,
          isPaginationEnabled,
          searchFilters,
        } = dialog;

        const isTopDialog = index === topIndex;
        const key = `${type}-${index}`;

        switch (type) {
          case "explore":
            return (
              <Suspense key={key} fallback={null}>
                <ExploreDialog
                  isOpen={isOpen}
                  title={title}
                  movies={movies}
                  onClose={
                    isTopDialog
                      ? hasBackNavigation
                        ? onBack
                        : onClose
                      : () => {}
                  }
                  showBackButton={isTopDialog && hasBackNavigation}
                  onMovieClick={onMovieClick}
                  zIndex={(zIndex || 9999) + index}
                  discoverType={discoverType}
                  discoverContent={discoverContent}
                  isPaginationEnabled={isPaginationEnabled}
                  searchFilters={searchFilters}
                  onPersonClick={handlePersonFromExplore}
                />
              </Suspense>
            );

          case "cast":
            return (
              <Suspense key={key} fallback={null}>
                <CastDialog
                  isOpen={isOpen}
                  castId={castId || ""}
                  castName={castName || title}
                  onClose={
                    isTopDialog
                      ? hasBackNavigation
                        ? onBack
                        : onClose
                      : () => {}
                  }
                  onBack={isTopDialog && hasBackNavigation ? onBack : undefined}
                  backdropUrl={backdropUrl}
                  zIndex={(zIndex || 10000) + index}
                />
              </Suspense>
            );

          case "info":
            return (
              <Suspense key={key} fallback={null}>
                <TitleDialog
                  isOpen={isOpen}
                  titleId={titleId || ""}
                  onClose={
                    isTopDialog
                      ? hasBackNavigation
                        ? onBack
                        : onClose
                      : () => {}
                  }
                  onBack={isTopDialog && hasBackNavigation ? onBack : undefined}
                  onMovieChange={(id) => {
                    onInfoDialogOpen?.(id);
                  }}
                  onOpenCastDialog={onOpenCastDialog}
                />
              </Suspense>
            );

          default:
            return null;
        }
      })}
    </>
  );
}