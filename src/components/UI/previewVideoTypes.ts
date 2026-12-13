export interface PreviewVideoProps {
  src: string;
  className?: string;
  muted?: boolean;
  paused?: boolean;
  onReady?: () => void;
  onEnded?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onTimeUpdate?: (currentTime: number) => void;
}