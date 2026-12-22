import { WATCH_HEADER_BTN_CLASS } from "./watchControlClasses";

interface VideoHeaderProps {
  showControls: boolean;
  onBack: () => void;
  onReport?: () => void;
  forceVisible?: boolean;
}

export default function VideoHeader({
  showControls,
  onBack,
  onReport,
  forceVisible = false,
}: VideoHeaderProps) {
  const visible = showControls || forceVisible;

  return (
    <div
      className={`pointer-events-none absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-2 transition-opacity duration-300 sm:p-5 md:p-6 lg:p-8 ${
        visible ? "opacity-100 [&_button]:pointer-events-auto" : "opacity-0"
      }`}
    >
      <button
        type="button"
        onClick={onBack}
        className={WATCH_HEADER_BTN_CLASS}
        aria-label="Back to Browse"
      >
        <svg
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          role="img"
          aria-hidden
        >
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M6.414 11H21v2H6.414l5.293 5.293-1.414 1.414-7-7a1 1 0 0 1 0-1.414l7-7 1.414 1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={onReport}
        className={WATCH_HEADER_BTN_CLASS}
        title="Report a playback problem"
        aria-label="Report a playback problem"
      >
        <svg
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          role="img"
          aria-hidden
        >
          <path
            fill="white"
            fillRule="evenodd"
            d="M3 2a1 1 0 0 0-1 1v19h2V10.579c1.85.029 3.241.142 5 .334v2.658a1 1 0 0 0 .726.962C13.026 15.473 15.873 16 21 16a1 1 0 0 0 1-1V8.429a1 1 0 0 0-1-1c-2.383 0-3.939-.117-6-.342V4.43a1 1 0 0 0-.726-.962C10.974 2.528 8.127 2 3 2m1 6.579c2.257.034 3.859.188 6.113.446l.887.101v3.685c2.616.706 5.052 1.123 9 1.182V9.42c-2.257-.034-3.859-.188-6.113-.446l-.887-.1V5.189c-2.616-.706-5.051-1.123-9-1.182z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}
