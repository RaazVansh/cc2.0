'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface SpeechRecognitionHook {
  isListening: boolean;
  transcript: string;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  clearTranscript: () => void;
  isSupported: boolean;
  permissionStatus: 'prompt' | 'granted' | 'denied' | 'unavailable';
}

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition | undefined;
    webkitSpeechRecognition: typeof SpeechRecognition | undefined;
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
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        console.log("[SpeechRecognition] onstart: Listening started.");
        setIsListening(true);
        setError(null);
      };

      recognitionRef.current.onend = () => {
        console.log("[SpeechRecognition] onend: Listening ended.");
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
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
        setIsListening(false);
      };

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscriptSegment = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscriptSegment += event.results[i][0].transcript;
          }
        }
        if (finalTranscriptSegment) {
          console.log("[SpeechRecognition] onresult: Final transcript segment:", finalTranscriptSegment);
          setTranscript(prev => (prev + finalTranscriptSegment).trim());
        }
      };

      if (navigator.permissions) {
        navigator.permissions.query({ name: 'microphone' as PermissionName }).then(status => {
          setPermissionStatus(status.state);
          status.onchange = () => setPermissionStatus(status.state);
        }).catch(() => {
            setPermissionStatus('prompt');
        });
      }
    } else {
      setIsSupported(false);
      setPermissionStatus('unavailable');
      setError('Speech recognition is not supported in this browser.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onresult = null;
        if (isListening) { // Check if it's actually listening before trying to stop
          try {
            recognitionRef.current.stop();
          } catch (e) {
            console.warn("[SpeechRecognition] Error stopping recognition during cleanup (already stopped?):", e);
          }
        }
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // isListening removed from deps to avoid re-binding listeners excessively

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
    setTranscript(''); 
    setError(null); 
    try {
        recognitionRef.current.start();
    } catch (e: any) {
        console.error("[SpeechRecognition] Error starting speech recognition:", e);
        setError("Could not start voice recognition. Please try again.");
        setIsListening(false);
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
       console.warn("[SpeechRecognition] Error stopping recognition (may have already stopped):", e);
    }
    // isListening will be set to false by the 'onend' event
  }, [isListening]);

  return { isListening, transcript, error, startListening, stopListening, clearTranscript, isSupported, permissionStatus };
}
