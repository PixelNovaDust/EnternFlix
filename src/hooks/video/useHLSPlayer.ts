import { useState, useCallback } from "react";

export function useHLSPlayer() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showVideo, setShowVideo] = useState(false);

  const handleManifestParsed = useCallback(() => {
    setIsLoading(false);
    setShowVideo(true);
  }, []);

  const handleError = useCallback((errorMessage: string) => {
    setError(errorMessage);
    setIsLoading(false);
  }, []);

  const resetPlayerState = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setShowVideo(false);
  }, []);

  return {
    isLoading,
    error,
    showVideo,
    handleManifestParsed,
    handleError,
    resetPlayerState,
  };
}
