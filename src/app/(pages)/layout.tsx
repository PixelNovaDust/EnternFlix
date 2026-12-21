import { Suspense } from "react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import { DialogProvider } from "@/hooks/ui/useDialogManager";
import BrowsePreviewWarmup from "@/components/Layout/BrowsePreviewWarmup";

export default function PagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <BrowsePreviewWarmup />
      <DialogProvider>
        <div className="flex flex-col min-h-screen">
          <Suspense fallback={<div className="h-[var(--navbar-height)] bg-zinc-900" aria-hidden="true" />}>
            <Navbar />
          </Suspense>
          <Suspense fallback={<div className="min-h-screen bg-zinc-900" aria-hidden="true" />}>
            {children}
          </Suspense>
          <Footer />
        </div>
      </DialogProvider>
    </>
  );
}