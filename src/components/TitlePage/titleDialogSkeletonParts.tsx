import { cn } from "@/utils/cn";
import {
  TITLE_DIALOG_BODY_CLASS,
  TITLE_DIALOG_HERO_CLASS,
} from "@/components/TitlePage/titleDialogHeroMetrics";
import CircularButton from "@/components/UI/CircularButton";

function SkeletonBar({ className }: { className?: string }) {
  return <div className={cn("rounded bg-zinc-800", className)} aria-hidden />;
}

function SkeletonLabelValueRow({
  labelWidth,
  valueWidth = "max-w-md",
}: {
  labelWidth: string;
  valueWidth?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs sm:text-sm">
      <SkeletonBar className={cn("h-3.5 sm:h-4 shrink-0", labelWidth)} />
      <SkeletonBar className={cn("h-3.5 sm:h-4 flex-1", valueWidth)} />
    </div>
  );
}

/** Matches full title dialog loading meta row + quality line. */
export function TitleDialogInfoMetaSkeleton({
  className,
  animated = true,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <div
      className={cn(
        "mb-4 flex flex-col gap-2.5 sm:mb-6",
        animated && "animate-pulse",
        className,
      )}
      aria-busy="true"
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <SkeletonBar className="h-3.5 sm:h-4 md:h-[1em] w-16 sm:w-20" />
          <SkeletonBar className="h-3.5 sm:h-4 md:h-[1em] w-10 sm:w-12" />
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <SkeletonBar className="h-[1em] min-h-[14px] w-[2px] rounded-none" />
          <SkeletonBar className="h-3.5 sm:h-4 w-10 sm:w-12" />
        </div>
      </div>
      <SkeletonBar className="h-5 sm:h-6 w-28 sm:w-32" />
    </div>
  );
}

/** Matches full title dialog loading overview lines. */
export function TitleDialogOverviewSkeleton({
  className,
  animated = true,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <div
      className={cn("space-y-2", animated && "animate-pulse", className)}
      aria-busy="true"
    >
      <SkeletonBar className="h-3 sm:h-[15px] w-full" />
      <SkeletonBar className="h-3 sm:h-[15px] w-full" />
      <SkeletonBar className="h-3 sm:h-[15px] w-[96%]" />
      <SkeletonBar className="h-3 sm:h-[15px] w-[82%]" />
      <div className="pt-0.5">
        <SkeletonBar className="h-3 w-10" />
      </div>
    </div>
  );
}

/** Matches full title dialog loading metadata column. */
export function TitleDialogMetadataSkeleton({
  className,
  animated = true,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <div
      className={cn("space-y-3", animated && "animate-pulse", className)}
      aria-busy="true"
    >
      <SkeletonBar className="h-3.5 sm:h-4 w-full max-w-lg" />
      <SkeletonLabelValueRow labelWidth="w-9" valueWidth="max-w-[10rem]" />
      <SkeletonLabelValueRow labelWidth="w-14" valueWidth="max-w-[8rem]" />
      <SkeletonLabelValueRow labelWidth="w-24" valueWidth="max-w-[9rem]" />
    </div>
  );
}

/** Matches full title dialog loading About heading. */
export function TitleDialogAboutHeadingSkeleton({
  className,
  animated = true,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <div
      className={cn(
        "mb-4 sm:mb-6 flex flex-wrap items-baseline gap-2",
        animated && "animate-pulse",
        className,
      )}
      aria-busy="true"
    >
      <SkeletonBar className="h-5 sm:h-6 lg:h-7 w-12 sm:w-14" />
      <SkeletonBar className="h-6 sm:h-7 lg:h-8 w-40 sm:w-56 md:w-64 max-w-[75%]" />
    </div>
  );
}

/** Matches full title dialog loading About body rows + rating block. */
export function TitleDialogAboutBodySkeleton({
  className,
  animated = true,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <div
      className={cn("space-y-2.5", animated && "animate-pulse", className)}
      aria-busy="true"
    >
      <SkeletonLabelValueRow labelWidth="w-[5.5rem]" />
      <SkeletonLabelValueRow labelWidth="w-[7.5rem]" />
      <SkeletonLabelValueRow labelWidth="w-[6.5rem]" />
      <SkeletonLabelValueRow labelWidth="w-12" />
      <SkeletonLabelValueRow labelWidth="w-9" />
      <SkeletonLabelValueRow labelWidth="w-14" />
      <SkeletonLabelValueRow labelWidth="w-9" />
      <SkeletonLabelValueRow labelWidth="w-[5.5rem]" />
      <div className="text-xs sm:text-sm pt-0.5">
        <SkeletonBar className="h-3.5 sm:h-4 w-[7.5rem] mb-2" />
        <div className="h-6 w-11 sm:w-12 border border-zinc-700 bg-zinc-800" />
        <SkeletonBar className="mt-2 h-3 sm:h-3.5 w-full max-w-md" />
      </div>
    </div>
  );
}

/** Hero block aligned with `DialogVideoSection` + `DialogActionButtons`. */
export function TitleDialogHeroSkeleton({
  onClose,
  animated = true,
}: {
  onClose?: () => void;
  animated?: boolean;
}) {
  return (
    <div
      className={cn(TITLE_DIALOG_HERO_CLASS, animated && "animate-pulse")}
      aria-busy="true"
    >
      <div className="absolute inset-0 bg-zinc-800" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />

      {onClose ? (
        <CircularButton
          onClick={onClose}
          variant="secondary"
          size="md"
          aria-label="Close dialog"
          className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 !border-0 !w-8 !h-8 sm:!w-10 sm:!h-10 animate-none"
          icon={
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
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
          }
        />
      ) : (
        <div
          className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-zinc-700/80"
          aria-hidden
        />
      )}

      <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-0 right-0 px-4 sm:px-8 md:px-16">
        <SkeletonBar className="mb-3 sm:mb-4 md:mb-6 h-7 sm:h-9 md:h-11 lg:h-14 xl:h-16 w-[min(92%,32rem)] rounded animate-none bg-zinc-700/90" />
        <div className="flex flex-row items-center gap-2 sm:gap-3">
          <SkeletonBar className="h-9 sm:h-10 md:h-11 w-28 sm:w-36 md:w-40 rounded animate-none bg-zinc-700/90" />
          <SkeletonBar className="h-9 w-9 sm:h-10 sm:w-10 rounded-full animate-none bg-zinc-700/80" />
          <SkeletonBar className="h-9 w-9 sm:h-10 sm:w-10 rounded-full animate-none bg-zinc-700/80" />
        </div>
      </div>
    </div>
  );
}

/** Body layout matching `DialogBanner` (grid + About). */
export function TitleDialogBodySkeleton({
  animated = true,
}: {
  animated?: boolean;
}) {
  return (
    <div className={TITLE_DIALOG_BODY_CLASS}>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2 lg:gap-8">
        <div>
          <TitleDialogInfoMetaSkeleton animated={animated} />
          <TitleDialogOverviewSkeleton animated={animated} />
        </div>
        <TitleDialogMetadataSkeleton animated={animated} />
      </div>

      <div className="mt-6 sm:mt-8 lg:mt-12">
        <TitleDialogAboutHeadingSkeleton animated={animated} />
        <TitleDialogAboutBodySkeleton animated={animated} />
      </div>
    </div>
  );
}