'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface SpeechRecognitionHook {
  isListening: boolean;
  readonly transcript: string;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  clearTranscript: () => void;
  isSupported: boolean;
  permissionStatus: 'prompt' | 'granted' | 'denied' | 'unavailable';
}

declare global {
  interface Window {
    SpeechRecognition: typeof globalThis.SpeechRecognition | undefined;
    webkitSpeechRecognition: typeof globalThis.SpeechRecognition | undefined;
  }

  var SpeechRecognition: {
    prototype: SpeechRecognition;
    new (): SpeechRecognition;
  };

  interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    onstart: (() => void) | null;
    onend: (() => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
  }

  interface SpeechRecognitionEvent {
    resultIndex: number;
    results: SpeechRecognitionResultList;
  }

  interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }

  interface SpeechRecognitionResult {
    isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }

  interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
  }

  interface SpeechRecognitionErrorEvent {
    error: string; // This is the key property for error types like 'no-speech'
  }
}

export function useSpeechRecognition(): SpeechRecognitionHook {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<'prompt' | 'granted' | 'denied' | 'unavailable'>('unavailable');
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      setIsSupported(true);
      setPermissionStatus('prompt'); 
      recognitionRef.current = new SpeechRecognitionAPI();
      recognitionRef.current.continuous = false; 
      recognitionRef.current.interimResults = true; // Set to true to get interim results
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        console.log("[SpeechRecognition] onstart: Listening started.");
        setIsListening(true);
        setError(null); // Clear previous errors
      };

      recognitionRef.current.onend = () => {
        console.log("[SpeechRecognition] onend: Listening ended.");
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
        // Log the raw event error for debugging
        console.error('[SpeechRecognition] onerror: Raw error event:', event);
        
        if (event.error === 'no-speech') {
          console.info('[SpeechRecognition] Info: No speech detected.');
          setError('No speech was detected. Please try again.');
        } else if (event.error === 'audio-capture') {
          console.error('[SpeechRecognition] Error: Audio capture failed.', event.error);
          setError('Audio capture failed. Make sure your microphone is working.');
        } else if (event.error === 'not-allowed') {
          console.error('[SpeechRecognition] Error: Microphone access denied.', event.error);
          setError('Microphone access denied. Please enable microphone permissions in your browser settings.');
          setPermissionStatus('denied');
        } else {
          console.error('[SpeechRecognition] Error: An unexpected error occurred during speech recognition.', event.error);
          setError(`An error occurred during speech recognition: ${event.error}`);
        }
        setIsListening(false); // Ensure listening state is reset on error
      };

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        let interimTranscriptSegment = '';
        let finalTranscriptSegment = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const segment = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscriptSegment += segment;
          } else {
            interimTranscriptSegment += segment;
          }
        }
        
        if (finalTranscriptSegment) {
          console.log("[SpeechRecognition] onresult: Final transcript segment:", finalTranscriptSegment);
          // Append final segment to the existing transcript
          setTranscript(prev => (prev + finalTranscriptSegment).trim());
        } else if (interimTranscriptSegment) {
           // Optionally, you could update a separate state for interim transcript
           // or update the main transcript if you want live updates.
           // For this implementation, we only update with final results.
           console.log("[SpeechRecognition] onresult: Interim transcript segment:", interimTranscriptSegment);
        }
      };

      // Check initial permission status
      if (navigator.permissions) {
        navigator.permissions.query({ name: 'microphone' as PermissionName }).then(status => {
          setPermissionStatus(status.state);
          status.onchange = () => setPermissionStatus(status.state); // Listen for changes
        }).catch((permError) => {
            console.warn("[SpeechRecognition] Error querying microphone permission:", permError);
            setPermissionStatus('prompt'); // Fallback if query fails
        });
      }
    } else {
      setIsSupported(false);
      setPermissionStatus('unavailable');
      setError('Speech recognition is not supported in this browser.');
    }

    // Cleanup function
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onresult = null;
        if (isListening) { // Only try to stop if it was actually listening
          try {
            recognitionRef.current.stop();
          } catch (e) {
            // Log warning if stopping failed, but don't crash
            console.warn("[SpeechRecognition] Error stopping recognition during cleanup (already stopped?):", e);
          }
        }
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array: setup and cleanup runs once on mount/unmount.

  const clearTranscript = useCallback(() => {
    console.log("[SpeechRecognition] clearTranscript called.");
    setTranscript('');
  }, []);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListening) {
      console.log("[SpeechRecognition] startListening: Already listening or not supported/initialized.");
      return;
    }
    if (permissionStatus === 'denied') {
        setError('Microphone access denied. Please enable microphone permissions in your browser settings.');
        return;
    }
    if (permissionStatus === 'unavailable') {
        setError('Speech recognition is not supported or microphone is unavailable.');
        return;
    }
    
    console.log("[SpeechRecognition] startListening: Clearing transcript and starting recognition.");
    setTranscript(''); // Clear previous transcript for a new session
    setError(null); // Clear previous errors
    
    try {
        recognitionRef.current.start();
    } catch (e: any) {
        // Catch synchronous errors from calling start() itself
        console.error("[SpeechRecognition] Error starting speech recognition:", e);
        setError("Could not start voice recognition. Please ensure microphone access and try again.");
        setIsListening(false); // Ensure listening state is reset
    }
  }, [isListening, permissionStatus]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isListening) {
      console.log("[SpeechRecognition] stopListening: Not listening or not initialized.");
      return;
    }
    console.log("[SpeechRecognition] stopListening: Stopping recognition.");
    try {
      recognitionRef.current.stop();
    } catch (e) {
       // Log warning if stopping failed, but don't crash
       console.warn("[SpeechRecognition] Error stopping recognition (may have already stopped):", e);
    }
    // isListening state will be set to false by the 'onend' event handler
  }, [isListening]);

  return { isListening, transcript, error, startListening, stopListening, clearTranscript, isSupported, permissionStatus };
}
