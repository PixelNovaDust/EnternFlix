import { PlaybackInfo } from "@/types/playback";

interface PausedOverlayProps {
  info: PlaybackInfo;
  onPlay: () => void;
}

export default function PausedOverlay({ info, onPlay }: PausedOverlayProps) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label="Resume playback"
      className="absolute inset-0 z-[5] block h-full w-full cursor-pointer bg-black/80 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 z-[6] flex flex-col justify-between gap-3 px-[clamp(0.75rem,3vmin,2.5rem)] py-[clamp(0.75rem,2.5vmin,2rem)] pt-[clamp(2.75rem,9vmin,5rem)] pb-[clamp(3.5rem,12vmin,6rem)] max-[480px]:landscape:flex-row max-[480px]:landscape:items-start max-[480px]:landscape:justify-between sm:px-12 sm:py-8 sm:pt-20 sm:pb-24 md:px-24 md:py-12 md:pt-28 md:pb-32 lg:px-36 lg:pt-36 lg:pb-40"
      >
        <span className="block min-w-0 max-w-[min(100%,42rem)] space-y-[clamp(0.25rem,1vmin,1rem)]">
          <span className="block text-[clamp(0.625rem,2vmin,0.875rem)] font-medium uppercase tracking-wide text-white/50">
            You&apos;re watching
          </span>
          <span className="block text-[clamp(1.125rem,4.5vmin,3rem)] font-bold leading-tight text-white drop-shadow-lg">
            {info.title}
          </span>
          <span className="line-clamp-2 block text-[clamp(0.75rem,2.2vmin,1.125rem)] font-light leading-snug text-white/90 drop-shadow-lg sm:line-clamp-3 md:line-clamp-4 lg:line-clamp-none">
            {info.overview}
          </span>
          {info.casts && info.casts.length > 0 && (
            <span className="line-clamp-1 block text-[clamp(0.625rem,1.8vmin,0.875rem)] font-normal text-white/40 drop-shadow-lg">
              {info.casts.map((c) => c.name).join(", ")}
            </span>
          )}
        </span>
        <span className="shrink-0 self-end pl-2 sm:pl-4 max-[480px]:landscape:self-start">
          <span className="text-[clamp(0.625rem,2vmin,0.875rem)] font-medium text-white/50 drop-shadow-lg">
            Paused
          </span>
        </span>
      </span>
    </button>
  );
}