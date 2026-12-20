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
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          <Suspense fallback={null}>{children}</Suspense>
          <Footer />
        </div>
      </DialogProvider>
    </>
  );
}