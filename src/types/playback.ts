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

export interface PlaybackSeekSprite {
  imageUrl: string;
  vttUrl: string;
}

/** Short hover/banner preview clip (progressive MP4 or HLS). */
export interface PlaybackPreview {
  path: string;
  durationSec?: number;
  startSec?: number;
}

export interface PlaybackData {
  durationSec: number;
  defaultLanguage?: string;
  maxResolution?: string;
  streaming: {
    type: string;
    masterPlaylist: string;
    /** Resolved URL or same-origin path for the player after CDN ladder probe. */
    playbackSourceUrl?: string;
    /** When true, playback API already validated CDN ladder — skip client refine. */
    ladderValidated?: boolean;
    /** Bust cache when publish revision changes (pairs with filtered master URL). */
    manifestRevision?: string;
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
  seekSprite?: PlaybackSeekSprite;
  preview?: PlaybackPreview;
  info?: PlaybackInfo;
  subtitles?: {
    tracks: SubtitleTrack[];
    defaultTrackId: string | null;
  };
}
