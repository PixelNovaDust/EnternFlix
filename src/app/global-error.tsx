"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logger/logger";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Root layout error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6 text-center text-white">
        <h1 className="mb-3 text-3xl font-bold">Something went wrong</h1>
        <p className="mb-6 max-w-md text-sm text-zinc-400">
          An unexpected error occurred while loading the application.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-md bg-white px-5 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
          >
            Try again
          </button>
          <a
            href="/browse"
            className="rounded-md bg-zinc-800 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
          >
            Go home
          </a>
        </div>
      </body>
    </html>
  );
}
