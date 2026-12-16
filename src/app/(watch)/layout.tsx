import CriticalApiErrorGate from "@/components/Errors/CriticalApiErrorGate";

/** Full-screen playback — no site chrome (navbar / footer). */
export default function WatchRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CriticalApiErrorGate>
      <div className="min-h-screen bg-black text-white">{children}</div>
    </CriticalApiErrorGate>
  );
}