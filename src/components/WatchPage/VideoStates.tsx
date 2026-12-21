import { LoadingSpinnerStatus } from "@/components/UI/LoadingSpinner";

export function LoadingState() {
  return (
    <div className="absolute inset-0 flex items-center justify-center z-10">
      <LoadingSpinnerStatus label="Loading video" />
    </div>
  );
}

export function ErrorState({
  error,
  onBack,
  onRetry,
  showBackButton = true,
}: {
  error: string;
  onBack: () => void;
  onRetry?: () => void;
  showBackButton?: boolean;
}) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      role="alert"
    >
      <div className="text-center max-w-xl px-6">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
          Playback Error
        </h1>
        <p className="text-zinc-300 text-base md:text-lg mb-2">
          We could not start this stream right now.
        </p>
        <p className="text-zinc-500 text-sm md:text-base mb-6">{error}</p>
        <div className="flex items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-6 py-2 bg-white text-black rounded hover:bg-gray-200 transition-colors"
            >
              Retry
            </button>
          )}
          {showBackButton && (
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-2 bg-zinc-800 text-white rounded hover:bg-zinc-700 transition-colors"
            >
              Go Back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
