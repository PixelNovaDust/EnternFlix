/** Full-screen playback — no site chrome (navbar / footer). */
export default function WatchRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-black text-white">{children}</div>
  );
}