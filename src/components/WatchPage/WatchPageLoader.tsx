export default function WatchPageLoader() {
  return (
    <main
      className="min-h-screen bg-black flex items-center justify-center"
      aria-busy="true"
      aria-live="polite"
    >
      <p className="text-white text-xl">Loading video...</p>
    </main>
  );
}