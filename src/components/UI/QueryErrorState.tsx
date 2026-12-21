interface QueryErrorStateProps {
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
}

export default function QueryErrorState({
  message = "Unable to load content right now.",
  onRetry,
  compact = false,
}: QueryErrorStateProps) {
  return (
    <div
      className={
        compact
          ? "flex flex-wrap items-center gap-3 py-4 text-sm text-zinc-400"
          : "flex flex-col items-center justify-center gap-3 py-10 text-center text-zinc-400"
      }
      role="alert"
    >
      <p>{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md bg-zinc-800 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}
