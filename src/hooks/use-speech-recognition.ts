'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface SpeechRecognitionHook {
  isListening: boolean;
  transcript: string;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  isSupported: boolean;
  permissionStatus: 'prompt' | 'granted' | 'denied' | 'unavailable'; // unavailable means API not supported
}

// Ensure SpeechRecognition types are available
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
      setPermissionStatus('prompt'); // Assume prompt initially, will be updated by permission check
      recognitionRef.current = new SpeechRecognitionAPI();
      recognitionRef.current.continuous = false; // Process single utterances
      recognitionRef.current.interimResults = true; // Get interim results for faster feedback
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          setError('No speech was detected. Please try again.');
        } else if (event.error === 'audio-capture') {
          setError('Audio capture failed. Make sure your microphone is working.');
        } else if (event.error === 'not-allowed') {
          setError('Microphone access denied. Please enable microphone permissions in your browser settings.');
          setPermissionStatus('denied');
        } else {
          setError(`An error occurred: ${event.error}`);
        }
        setIsListening(false);
      };

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        // For now, we only update with final transcript to avoid too many re-renders for AI processing
        // but you can use interim for UI feedback
        if (finalTranscript) {
             setTranscript(finalTranscript);
        } else {
            // Optionally provide interim feedback to UI if needed
            // setTranscript(interimTranscript); // This could be a separate state for UI display
        }
      };

      // Check initial permission status
      if (navigator.permissions) {
        navigator.permissions.query({ name: 'microphone' as PermissionName }).then(status => {
          setPermissionStatus(status.state);
          status.onchange = () => setPermissionStatus(status.state);
        }).catch(() => {
            // Fallback for browsers that might not support navigator.permissions for microphone well
            // or if it errors out. Assume prompt.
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
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListening) return;
    if (permissionStatus === 'denied') {
        setError('Microphone access denied. Please enable microphone permissions in your browser settings.');
        return;
    }
    if (permissionStatus === 'unavailable') {
        setError('Speech recognition is not supported or microphone is unavailable.');
        return;
    }
    setTranscript(''); // Clear previous transcript
    try {
        recognitionRef.current.start();
    } catch (e: any) {
        // This can happen if start() is called too soon after a previous stop()
        // or if there's an issue with the speech recognition service.
        console.error("Error starting speech recognition:", e);
        setError("Could not start voice recognition. Please try again.");
        setIsListening(false);
    }
  }, [isListening, permissionStatus]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isListening) return;
    recognitionRef.current.stop();
  }, [isListening]);

  return { isListening, transcript, error, startListening, stopListening, isSupported, permissionStatus };
}
