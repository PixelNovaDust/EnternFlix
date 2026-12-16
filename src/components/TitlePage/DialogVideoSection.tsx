"use client";

import { useRef, useState } from "react";
import CircularButton from "@/components/UI/CircularButton";
import VideoPlayer from "./VideoPlayer";
import VideoControls from "./VideoControls";
import DialogActionButtons from "./DialogActionButtons";
import { DialogVideoSectionProps } from "@/types/title";
import { useTitleDialogPreviewPath } from "@/contexts/TitleDialogPlaybackContext";
import { TITLE_DIALOG_HERO_CLASS } from "./titleDialogHeroMetrics";

export default function DialogVideoSection({
  data,
  onClose,
}: DialogVideoSectionProps) {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const previewVideoPath = useTitleDialogPreviewPath();

  const handleVideoEnded = () => {
    setIsVideoPlaying(false);
    setVideoEnded(true);
  };

  const handleVideoLoaded = () => {
    setIsVideoPlaying(true);
  };

  const handleReplayVideo = () => {
    if (videoRef.current) {
      setVideoEnded(false);
      setIsVideoPlaying(false);
      videoRef.current.currentTime = 0;
      void videoRef.current.play();
    }
  };

  return (
    <div className={TITLE_DIALOG_HERO_CLASS}>
      {data && (
        <>
          <VideoPlayer
            showVideo={true}
            isMuted={isMuted}
            videoRef={videoRef}
            data={data}
            previewVideoPath={previewVideoPath}
            onVideoEnded={handleVideoEnded}
            onVideoLoaded={handleVideoLoaded}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />

          <CircularButton
            onClick={onClose}
            variant="secondary"
            size="md"
            aria-label="Close dialog"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 !border-0 !w-8 !h-8 sm:!w-10 sm:!h-10"
            icon={
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            }
          />

          <DialogActionButtons
            title={data.title ?? ""}
            contentId={data.id?.toString() || ""}
            contentType={data.contentType || "MOVIE"}
            onClose={onClose}
          />

          {isVideoPlaying && (
            <VideoControls
              isMuted={isMuted}
              onToggleMute={() => setIsMuted(!isMuted)}
            />
          )}

          {videoEnded && (
            <div className="absolute bottom-4 sm:bottom-5 md:bottom-6 right-4 sm:right-5 md:right-6">
              <button
                type="button"
                onClick={handleReplayVideo}
                aria-label="Replay video"
                className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 lg:w-11 lg:h-11 rounded-full border-2 border-white/30 bg-transparent hover:border-white/60 hover:bg-white/10 flex items-center justify-center transition-all duration-200 opacity-30 hover:opacity-75"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 sm:w-5 sm:h-5 md:w-5 md:h-5 text-white/50"
                  fill="none"
                  role="img"
                  aria-hidden
                >
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M20.663 7A10 10 0 0 0 12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10h2c0 6.627-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0a11.99 11.99 0 0 1 10 5.365V2h2v6a1 1 0 0 1-1 1h-6V7z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
