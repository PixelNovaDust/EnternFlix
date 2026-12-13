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
        className="absolute inset-0 z-[6] flex items-start justify-between px-16 sm:px-20 md:px-28 lg:px-36 py-12 md:py-16 pt-40 md:pt-48 pb-44 md:pb-48"
      >
        <span className="max-w-2xl space-y-3 md:space-y-4 block">
          <span className="block text-white/50 text-sm md:text-base">
            You&apos;re watching
          </span>
          <span className="block text-white text-3xl sm:text-4xl md:text-5xl font-bold drop-shadow-lg">
            {info.title}
          </span>
          <span className="block text-white/90 text-base md:text-lg font-light leading-relaxed drop-shadow-lg">
            {info.overview}
          </span>
          {info.casts && info.casts.length > 0 && (
            <span className="block text-white/40 text-sm md:text-base font-normal drop-shadow-lg">
              Cast: {info.casts.map((c) => c.name).join(", ")}
            </span>
          )}
        </span>
        <span className="self-end shrink-0 pl-6">
          <span className="text-white/50 text-sm md:text-base font-medium drop-shadow-lg">
            Paused
          </span>
        </span>
      </span>
    </button>
  );
}
