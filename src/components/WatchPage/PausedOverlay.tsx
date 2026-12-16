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
      className="absolute inset-0 z-[5] block w-full h-full bg-black/80 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 z-[6] flex items-start justify-between gap-3 px-4 py-3 pt-12 pb-16 sm:px-12 sm:py-8 sm:pt-20 sm:pb-24 md:px-24 md:py-12 md:pt-32 md:pb-32 lg:px-36 lg:pt-40 lg:pb-40"
      >
        <span className="block min-w-0 max-w-[min(100%,42rem)] space-y-1.5 sm:space-y-2.5 md:space-y-4">
          <span className="block text-[0.65rem] font-medium uppercase tracking-wide text-white/50 sm:text-xs md:text-sm">
            You&apos;re watching
          </span>
          <span className="block text-lg font-bold leading-tight text-white drop-shadow-lg sm:text-2xl md:text-4xl lg:text-5xl">
            {info.title}
          </span>
          <span className="line-clamp-2 block text-xs font-light leading-snug text-white/90 drop-shadow-lg sm:line-clamp-3 sm:text-sm md:line-clamp-none md:text-base lg:text-lg">
            {info.overview}
          </span>
          {info.casts && info.casts.length > 0 && (
            <span className="line-clamp-1 block text-[0.65rem] font-normal text-white/40 drop-shadow-lg sm:text-xs md:text-sm">
              {info.casts.map((c) => c.name).join(", ")}
            </span>
          )}
        </span>
        <span className="shrink-0 self-end pl-2 sm:pl-4">
          <span className="text-[0.65rem] font-medium text-white/50 drop-shadow-lg sm:text-xs md:text-sm">
            Paused
          </span>
        </span>
      </span>
    </button>
  );
}
