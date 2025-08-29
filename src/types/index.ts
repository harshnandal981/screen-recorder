// Screen Recorder TypeScript Types

export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  recordedBlobs: Blob[];
}

export interface MediaStreamConstraints {
  video: {
    mediaSource: 'screen';
    width: { ideal: number };
    height: { ideal: number };
    frameRate?: { ideal: number };
  };
  audio: boolean;
}

export interface RecorderOptions {
  mimeType: string;
  videoBitsPerSecond?: number;
  audioBitsPerSecond?: number;
}

export interface RecordingError {
  name: 'NotAllowedError' | 'NotSupportedError' | 'SecurityError' | string;
  message: string;
}

export type RecordingStatus = 'inactive' | 'recording' | 'paused';

export interface RecorderEventHandlers {
  onDataAvailable: (event: BlobEvent) => void;
  onStop: () => void;
  onError: (event: Event) => void;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
}

// Utility types for better component props
export interface ButtonProps {
  variant: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

export interface StatusIndicatorProps {
  status: RecordingStatus;
  duration?: number;
  error?: string;
}

// Configuration types
export interface AppConfig {
  maxRecordingDuration?: number; // in seconds
  defaultVideoQuality: 'HD' | 'FHD' | '4K';
  enableAudio: boolean;
  autoSave: boolean;
}

export interface VideoQualitySettings {
  width: number;
  height: number;
  frameRate: number;
  bitrate: number;
}

// Constants
export const VIDEO_QUALITIES: Record<string, VideoQualitySettings> = {
  HD: { width: 1280, height: 720, frameRate: 30, bitrate: 2500000 },
  FHD: { width: 1920, height: 1080, frameRate: 30, bitrate: 5000000 },
  '4K': { width: 3840, height: 2160, frameRate: 30, bitrate: 15000000 }
};

export const SUPPORTED_MIME_TYPES = [
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/mp4;codecs=h264',
  'video/webm'
];

export const DEFAULT_CONFIG: AppConfig = {
  maxRecordingDuration: 3600, // 1 hour
  defaultVideoQuality: 'FHD',
  enableAudio: true,
  autoSave: false
};
