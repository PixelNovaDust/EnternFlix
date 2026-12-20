"use client";

import { useEffect } from "react";
import NotFoundContent from "@/components/NotFound/NotFoundContent";
import { getHttpErrorStatus } from "@/lib/api/httpError";
import { logger } from "@/lib/logger/logger";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Global error:", error);
  }, [error]);

  const statusCode = getHttpErrorStatus(error);

  return (
    <NotFoundContent
      mode="error"
      statusCode={statusCode}
      onRetry={() => window.location.reload()}
      onBeforeNavigate={() => reset()}
    />
  );
}
