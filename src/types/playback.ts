export interface PlaybackInfo {
  casts: Array<{ id: string; name: string }>;
  overview: string;
  title: string;
}

export interface VideoQuality {
  name: string;
  resolution: string;
  playlist: string;
}

export interface PlaybackAudioTrack {
  id: string;
  label: string;
  language: string;
  isDefault: boolean;
  playlist: string;
}

export interface PlaybackThumbnail {
  path: string;
  isPrimary: boolean;
}

export interface SubtitleTrack {
  id: string;
  label: string;
  language: string;
  format: string;
  url: string;
  default: boolean;
}

export interface PlaybackData {
  durationSec: number;
  defaultLanguage?: string;
  maxResolution?: string;
  streaming: {
    type: string;
    masterPlaylist: string;
  };
  video: {
    qualities: VideoQuality[];
    defaultQuality: string;
  };
  audio: {
    defaultLanguage?: string;
    tracks: PlaybackAudioTrack[];
  };
  thumbnails: PlaybackThumbnail[];
  info?: PlaybackInfo;
  subtitles?: {
    tracks: SubtitleTrack[];
    defaultTrackId: string | null;
  };
}
