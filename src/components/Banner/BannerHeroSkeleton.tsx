const BANNER_HEIGHT_CLASS =
  "h-[70vh] sm:h-[80vh] md:h-[92vh] lg:h-[100vh]";

/** Placeholder shell while featured banner data or art loads (preserves layout / LCP slot). */
export default function BannerHeroSkeleton() {
  return (
    <section
      className={`relative ${BANNER_HEIGHT_CLASS} overflow-hidden bg-zinc-800/90`}
      aria-busy="true"
      aria-label="Loading featured banner"
    >
      <div className="absolute inset-0 animate-pulse bg-zinc-800" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/30 to-transparent pointer-events-none" />

      <div className="absolute left-0 right-0 bottom-[26%] sm:bottom-[28%] md:bottom-1/3 lg:bottom-[38%] xl:bottom-2/5 z-10 px-4 sm:px-6 md:px-10 lg:px-14 xl:px-16 animate-pulse">
        <div className="h-8 sm:h-10 md:h-12 lg:h-14 xl:h-16 w-[min(88%,24rem)] rounded bg-zinc-700/90 mb-3 sm:mb-4" />
        <div className="space-y-2 mb-4 sm:mb-5 max-w-md hidden sm:block">
          <div className="h-3 sm:h-3.5 w-full rounded bg-zinc-700/80" />
          <div className="h-3 sm:h-3.5 w-[90%] rounded bg-zinc-700/80" />
        </div>
        <div className="flex flex-row items-center gap-2 sm:gap-3">
          <div className="h-9 sm:h-10 md:h-11 w-28 sm:w-32 md:w-36 rounded bg-zinc-700/90" />
          <div className="h-9 sm:h-10 md:h-11 w-32 sm:w-36 rounded bg-zinc-600/70" />
        </div>
      </div>
    </section>
  );
}

export { BANNER_HEIGHT_CLASS };