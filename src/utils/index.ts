// Screen Recorder Utility Functions

import { SUPPORTED_MIME_TYPES, VideoQualitySettings } from '../types';

/**
 * Format recording duration in MM:SS or HH:MM:SS format
 */
export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Generate a filename with timestamp
 */
export const generateFilename = (extension: string = 'webm'): string => {
  const now = new Date();
  const timestamp = now.toISOString().slice(0, 19).replace(/:/g, '-');
  return `screen-recording-${timestamp}.${extension}`;
};

/**
 * Check if MediaRecorder API is supported
 */
export const isMediaRecorderSupported = (): boolean => {
  return !!(typeof navigator !== 'undefined' &&
           navigator.mediaDevices &&
           typeof navigator.mediaDevices.getDisplayMedia === 'function' &&
           typeof window.MediaRecorder === 'function');
};

/**
 * Check if a specific MIME type is supported
 */
export const isMimeTypeSupported = (mimeType: string): boolean => {
  return MediaRecorder.isTypeSupported(mimeType);
};

/**
 * Get the best supported MIME type from the list
 */
export const getBestSupportedMimeType = (): string => {
  for (const mimeType of SUPPORTED_MIME_TYPES) {
    if (isMimeTypeSupported(mimeType)) {
      return mimeType;
    }
  }
  return 'video/webm'; // fallback
};

/**
 * Convert file size to human readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Create and trigger file download
 */
export const downloadFile = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  URL.revokeObjectURL(url);
};

/**
 * Get optimal video quality based on screen resolution
 */
export const getOptimalQuality = (): VideoQualitySettings => {
  const screenWidth = window.screen.width;
  const screenHeight = window.screen.height;
  
  if (screenWidth >= 3840 && screenHeight >= 2160) {
    return { width: 3840, height: 2160, frameRate: 30, bitrate: 15000000 };
  } else if (screenWidth >= 1920 && screenHeight >= 1080) {
    return { width: 1920, height: 1080, frameRate: 30, bitrate: 5000000 };
  } else {
    return { width: 1280, height: 720, frameRate: 30, bitrate: 2500000 };
  }
};

/**
 * Debounce function for performance optimization
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Check if running in development mode
 */
export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development';
};

/**
 * Check if HTTPS is being used (required for screen capture)
 */
export const isSecureContext = (): boolean => {
  return window.isSecureContext || window.location.protocol === 'https:' || 
         window.location.hostname === 'localhost';
};

/**
 * Get browser information
 */
export const getBrowserInfo = (): { name: string; version: string } => {
  const userAgent = navigator.userAgent;
  
  if (userAgent.includes('Chrome')) {
    const match = userAgent.match(/Chrome\/(\d+)/);
    return { name: 'Chrome', version: match ? match[1] : 'Unknown' };
  } else if (userAgent.includes('Firefox')) {
    const match = userAgent.match(/Firefox\/(\d+)/);
    return { name: 'Firefox', version: match ? match[1] : 'Unknown' };
  } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
    const match = userAgent.match(/Version\/(\d+)/);
    return { name: 'Safari', version: match ? match[1] : 'Unknown' };
  } else if (userAgent.includes('Edge')) {
    const match = userAgent.match(/Edge\/(\d+)/);
    return { name: 'Edge', version: match ? match[1] : 'Unknown' };
  }
  
  return { name: 'Unknown', version: 'Unknown' };
};

/**
 * Analytics event tracking (placeholder for future implementation)
 */
export const trackEvent = (eventName: string, properties?: Record<string, any>): void => {
  if (isDevelopment()) {
    console.log('📊 Event tracked:', eventName, properties);
  }
  // Implement actual analytics here if needed
};
