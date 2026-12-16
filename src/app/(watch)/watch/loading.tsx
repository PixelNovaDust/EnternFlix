import WatchPageLoader from "@/components/WatchPage/WatchPageLoader";

export default function WatchLoading() {
  return (
    <div className="fixed inset-0 z-[9999] bg-black">
      <WatchPageLoader />
    </div>
  );
}