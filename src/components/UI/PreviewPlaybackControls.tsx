"use client";

import { twMerge } from "tailwind-merge";

type PreviewControlVariant = "banner" | "card";

const variantStyles: Record<
  PreviewControlVariant,
  { mute: string; replay: string; icon: string }
> = {
  banner: {
    mute: "border-white/50 text-white/50 hover:border-white/50 hover:text-white/50 bg-black/40 hover:bg-white/10 opacity-80 hover:opacity-100 transition-all duration-300",
    replay:
      "border-white/50 text-white/50 bg-transparent hover:bg-white/10 opacity-50 hover:opacity-90 transition-opacity duration-300",
    icon: "w-4 h-4 sm:w-5 sm:h-5 md:w-5 md:h-5",
  },
  card: {
    mute: "border-white/30 text-white/30 hover:border-white/60 hover:text-white/60 bg-black/40 hover:bg-white/10 opacity-80 hover:opacity-100 transition-all duration-200",
    replay:
      "border-white/30 text-white/30 hover:border-white/60 hover:bg-white/10 opacity-30 hover:opacity-75 transition-all duration-200",
    icon: "w-3 h-3 sm:w-4 sm:h-4",
  },
};

function MutedIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M11 4a1 1 0 0 0-1.7-.7L4.58 8H1a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h3.59l4.7 4.7A1 1 0 0 0 11 20zM5.7 9.7 9 6.42V17.6l-3.3-3.3-.29-.29H2v-4h3.41zm9.6 0 2.29 2.3-2.3 2.3 1.42 1.4L19 13.42l2.3 2.3 1.4-1.42-2.28-2.3 2.3-2.3-1.42-1.4-2.3 2.28-2.3-2.3z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function UnmutedIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M24 12a14 14 0 0 0-4.1-9.9l-1.415 1.415a12 12 0 0 1 0 16.97L19.9 21.9A14 14 0 0 0 24 12M11 4a1 1 0 0 0-1.707-.707L4.586 8H1a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h3.586l4.707 4.707A1 1 0 0 0 11 20zM5.707 9.707 9 6.414v11.172l-3.293-3.293L5.414 14H2v-4h3.414zM16 12a6 6 0 0 0-1.757-4.243l-1.415 1.415a4 4 0 0 1 0 5.656l1.415 1.415A6 6 0 0 0 16 12m1.07-7.071a10 10 0 0 1 0 14.142l-1.413-1.414a8 8 0 0 0 0-11.314z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ReplayIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M20.663 7A10 10 0 0 0 12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10h2c0 6.627-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0a11.99 11.99 0 0 1 10 5.365V2h2v6a1 1 0 0 1-1 1h-6V7z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export interface PreviewPlaybackControlsProps {
  variant?: PreviewControlVariant;
  isMuted: boolean;
  isPreviewActive: boolean;
  videoEnded: boolean;
  hasVideo: boolean;
  onToggleMute: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onReplay: (event: React.MouseEvent<HTMLButtonElement>) => void;
  replayAriaLabel?: string;
  className?: string;
  buttonSizeClass?: string;
}

export default function PreviewPlaybackControls({
  variant = "card",
  isMuted,
  isPreviewActive,
  videoEnded,
  hasVideo,
  onToggleMute,
  onReplay,
  replayAriaLabel = "Replay preview",
  className,
  buttonSizeClass,
}: PreviewPlaybackControlsProps) {
  const styles = variantStyles[variant];

  if (!isPreviewActive && !videoEnded) {
    return null;
  }

  const sizeClass =
    buttonSizeClass ??
    (variant === "banner"
      ? "w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 lg:w-11 lg:h-11"
      : "w-7 h-7 sm:w-8 sm:h-8");

  return (
    <div className={twMerge("relative", sizeClass, className)}>
      {isPreviewActive && !videoEnded && (
        <button
          type="button"
          aria-label={isMuted ? "Turn audio on" : "Turn audio off"}
          className={twMerge(
            "absolute inset-0 rounded-full border-2 flex items-center justify-center",
            styles.mute,
          )}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onToggleMute}
        >
          {isMuted ? (
            <MutedIcon className={styles.icon} />
          ) : (
            <UnmutedIcon className={styles.icon} />
          )}
        </button>
      )}

      {videoEnded && hasVideo && (
        <button
          type="button"
          aria-label={replayAriaLabel}
          className={twMerge(
            "absolute inset-0 rounded-full border-2 flex items-center justify-center",
            styles.replay,
          )}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onReplay}
        >
          <ReplayIcon className={styles.icon} />
        </button>
      )}
    </div>
  );
}