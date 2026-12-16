export function LoadingSpinner({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-white/20 border-t-white ${className}`}
      aria-hidden
    />
  );
}

export function LoadingSpinnerStatus({ label = "Loading video" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center" role="status" aria-live="polite">
      <LoadingSpinner />
      <span className="sr-only">{label}</span>
    </div>
  );
}