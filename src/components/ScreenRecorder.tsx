import React, { useState, useRef, useCallback } from 'react';
import './ScreenRecorder.css';
import { RecordingState } from '../types';
import { 
  formatDuration, 
  generateFilename, 
  downloadFile, 
  isMediaRecorderSupported,
  getBestSupportedMimeType,
  getOptimalQuality,
  trackEvent 
} from '../utils';

const ScreenRecorder: React.FC = () => {
  const [recordingState, setRecordingState] = useState<RecordingState>({
    isRecording: false,
    isPaused: false,
    recordedBlobs: []
  });
  const [error, setError] = useState<string>('');
  const [recordingTime, setRecordingTime] = useState<number>(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer function to track recording duration
  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Start screen recording with modern settings
  const startRecording = async (): Promise<void> => {
    try {
      setError('');
      trackEvent('recording_started');
      
      // Get optimal quality settings
      const quality = getOptimalQuality();
      
      // Request screen capture permission with optimal settings
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: quality.width },
          height: { ideal: quality.height },
          frameRate: { ideal: quality.frameRate }
        },
        audio: true // Include system audio if available
      });

      streamRef.current = stream;

      // Get best supported MIME type
      const mimeType = getBestSupportedMimeType();
      
      // Create MediaRecorder instance with optimal settings
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: quality.bitrate
      });

      mediaRecorderRef.current = mediaRecorder;
      const chunks: Blob[] = [];

      // Handle data available event
      mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      // Handle recording stop event
      mediaRecorder.onstop = () => {
        setRecordingState(prev => ({
          ...prev,
          isRecording: false,
          isPaused: false,
          recordedBlobs: chunks
        }));
        stopTimer();
        
        // Clean up stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      };

      // Handle errors
      mediaRecorder.onerror = (event: any) => {
        console.error('MediaRecorder error:', event.error);
        setError('Recording failed: ' + event.error.message);
        stopRecording();
      };

      // Handle stream end (user stops sharing)
      stream.getVideoTracks()[0].onended = () => {
        if (mediaRecorder.state === 'recording') {
          stopRecording();
        }
      };

      // Start recording
      mediaRecorder.start(1000); // Collect data every second
      setRecordingState(prev => ({
        ...prev,
        isRecording: true,
        recordedBlobs: []
      }));
      setRecordingTime(0);
      startTimer();

    } catch (err: any) {
      console.error('Error starting recording:', err);
      
      if (err.name === 'NotAllowedError') {
        setError('Screen recording permission denied. Please allow access to your screen.');
      } else if (err.name === 'NotSupportedError') {
        setError('Screen recording is not supported by your browser.');
      } else {
        setError('Failed to start recording: ' + err.message);
      }
    }
  };

  // Stop screen recording
  const stopRecording = (): void => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      trackEvent('recording_stopped', { duration: recordingTime });
    }
    stopTimer();
  };

  // Pause recording
  const pauseRecording = (): void => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setRecordingState(prev => ({ ...prev, isPaused: true }));
      stopTimer();
      trackEvent('recording_paused', { duration: recordingTime });
    }
  };

  // Resume recording
  const resumeRecording = (): void => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setRecordingState(prev => ({ ...prev, isPaused: false }));
      startTimer();
      trackEvent('recording_resumed');
    }
  };

  // Save recorded video using modern utility
  const saveRecording = (): void => {
    if (recordingState.recordedBlobs.length === 0) {
      setError('No recording available to save.');
      return;
    }

    const blob = new Blob(recordingState.recordedBlobs, { type: 'video/webm' });
    const filename = generateFilename('webm');
    
    // Use modern download utility
    downloadFile(blob, filename);
    
    trackEvent('recording_saved', {
      duration: recordingTime,
      fileSize: blob.size,
      filename
    });
    
    // Reset state
    setRecordingState({
      isRecording: false,
      isPaused: false,
      recordedBlobs: []
    });
    setRecordingTime(0);
  };

  if (!isMediaRecorderSupported()) {
    return (
      <div className="screen-recorder">
        <div className="error-container">
          <h2>❌ Not Supported</h2>
          <p>Your browser doesn't support screen recording. Please use a modern browser like Chrome, Firefox, or Edge.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-recorder">
      <div className="recorder-container">
        <div className="header-section">
          <div className="app-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 10.5V7C17 4.79086 15.2091 3 13 3H4C1.79086 3 0 4.79086 0 7V17C0 19.2091 1.79086 21 4 21H13C15.2091 21 17 19.2091 17 17V13.5L21 17.5V6.5L17 10.5Z" fill="url(#gradient)"/>
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="21" y2="21" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#667eea"/>
                  <stop offset="1" stopColor="#764ba2"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1>Screen Recorder</h1>
          <p className="subtitle">Capture your screen in high quality</p>
        </div>

        {error && (
          <div className="error-message">
            <div className="error-icon">⚠️</div>
            <div className="error-text">{error}</div>
          </div>
        )}

        <div className="status-section">
          {recordingState.isRecording && (
            <div className="recording-status animate-fade-in">
              <div className="recording-indicator">
                <div className="pulse-container">
                  <div className="pulse-dot"></div>
                  <div className="pulse-ring"></div>
                </div>
                <span className="recording-text">Recording</span>
              </div>
              <div className="recording-time">
                <span className="time-display">{formatDuration(recordingTime)}</span>
                <span className="time-label">Duration</span>
              </div>
            </div>
          )}

          {recordingState.isPaused && (
            <div className="paused-status animate-fade-in">
              <div className="pause-icon">⏸️</div>
              <span>Recording Paused</span>
            </div>
          )}

          {!recordingState.isRecording && recordingState.recordedBlobs.length === 0 && (
            <div className="ready-status">
              <div className="ready-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none"/>
                  <polygon points="10,8 16,12 10,16" fill="currentColor"/>
                </svg>
              </div>
              <span>Ready to record</span>
            </div>
          )}
        </div>

        <div className="controls">
          {!recordingState.isRecording ? (
            <button
              className="btn btn-primary start-btn"
              onClick={startRecording}
              disabled={recordingState.recordedBlobs.length > 0}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <polygon points="5,3 19,12 5,21" fill="currentColor"/>
              </svg>
              Start Recording
            </button>
          ) : (
            <div className="recording-controls">
              {!recordingState.isPaused ? (
                <button
                  className="btn btn-secondary pause-btn"
                  onClick={pauseRecording}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="6" y="4" width="4" height="16" fill="currentColor"/>
                    <rect x="14" y="4" width="4" height="16" fill="currentColor"/>
                  </svg>
                  Pause
                </button>
              ) : (
                <button
                  className="btn btn-primary resume-btn"
                  onClick={resumeRecording}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="5,3 19,12 5,21" fill="currentColor"/>
                  </svg>
                  Resume
                </button>
              )}
              
              <button
                className="btn btn-danger stop-btn"
                onClick={stopRecording}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor"/>
                </svg>
                Stop
              </button>
            </div>
          )}

          {recordingState.recordedBlobs.length > 0 && !recordingState.isRecording && (
            <div className="save-section animate-slide-up">
              <div className="completion-message">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#27ae60" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Recording completed successfully!</span>
              </div>
              <button
                className="btn btn-success save-btn"
                onClick={saveRecording}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <polyline points="7,10 12,15 17,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Download Recording
              </button>
            </div>
          )}
        </div>

        <div className="info-cards">
          <div className="info-card">
            <div className="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3>Quick & Easy</h3>
            <p>One-click screen recording with automatic browser permission handling</p>
          </div>
          
          <div className="info-card">
            <div className="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                <line x1="8" y1="21" x2="16" y2="21" stroke="currentColor" strokeWidth="2"/>
                <line x1="12" y1="17" x2="12" y2="21" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h3>HD Quality</h3>
            <p>Record in high definition with VP9 codec and system audio capture</p>
          </div>
          
          <div className="info-card">
            <div className="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 16V8C20.9996 7.64928 20.9071 7.30481 20.7315 7.00116C20.556 6.69751 20.3037 6.44536 20 6.27L13 2.27C12.696 2.09446 12.3511 2.00205 12 2.00205C11.6489 2.00205 11.304 2.09446 11 2.27L4 6.27C3.69626 6.44536 3.44398 6.69751 3.26846 7.00116C3.09294 7.30481 3.00036 7.64928 3 8V16C3.00036 16.3507 3.09294 16.6952 3.26846 16.9988C3.44398 17.3025 3.69626 17.5546 4 17.73L11 21.73C11.304 21.9055 11.6489 21.9979 12 21.9979C12.3511 21.9979 12.696 21.9055 13 21.73L20 17.73C20.3037 17.5546 20.556 17.3025 20.7315 16.9988C20.9071 16.6952 20.9996 16.3507 21 16Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="7.5,4.21 12,6.81 16.5,4.21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="7.5,19.79 7.5,14.6 3,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="21,12 16.5,14.6 16.5,19.79" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="12,22.81 12,17 7.5,14.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="12" y1="6.81" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3>No Installation</h3>
            <p>Works directly in your browser - no downloads or plugins required</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScreenRecorder;
