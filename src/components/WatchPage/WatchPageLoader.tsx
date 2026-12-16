import { LoadingSpinnerStatus } from "@/components/UI/LoadingSpinner";

export default function WatchPageLoader() {
  return (
    <main className="min-h-screen bg-black flex items-center justify-center">
      <LoadingSpinnerStatus label="Loading video" />
    </main>
  );
}