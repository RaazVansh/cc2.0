'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Loader2, AlertTriangle, Bot } from 'lucide-react';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { aiVoiceAssistant, AiVoiceAssistantOutput } from '@/ai/flows/ai-voice-assistant';
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useRouter } from 'next/navigation'; 
import { Progress } from '@/components/ui/progress';


export function VoiceAssistantTool() {
  const {
    isListening,
    transcript,
    error: speechError,
    startListening,
    stopListening,
    isSupported,
    permissionStatus,
    clearTranscript, // Added from useSpeechRecognition if it exists, or manage locally
  } = useSpeechRecognition();
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState<AiVoiceAssistantOutput | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const prevTranscriptRef = useRef<string | null>(null); // To avoid reprocessing the same transcript


  useEffect(() => {
    if (speechError) {
      toast({
        title: "Voice Assistant Error",
        description: speechError,
        variant: "destructive",
      });
      if (speechError.includes('denied') || speechError.includes('not supported') || speechError.includes('unavailable')) {
        // Keep dialog open for critical errors.
      } else {
        setIsProcessing(false); 
      }
    }
  }, [speechError, toast]);

  const handleAIAction = useCallback((response: AiVoiceAssistantOutput) => {
    console.log("[VoiceAssistant] Handling AI Action:", response.action, "Parameters:", response.parameters);
    setShowDialog(true); 
    switch (response.action) {
      case 'convertCurrency':
        const { amount, fromCurrency, toCurrency } = response.parameters;
        if (amount && fromCurrency && toCurrency) {
          router.push(`/?amount=${amount}&from=${fromCurrency}&to=${toCurrency}`);
        } else {
          toast({ title: "Missing Parameters", description: "Could not perform conversion due to missing parameters.", variant: "destructive"});
        }
        break;
      case 'navigateToHome':
        router.push('/');
        break;
      case 'navigateToFavorites':
        router.push('/favorites');
        break;
      case 'navigateToHistoricalChart':
        const { fromCurrency: hcFrom, toCurrency: hcTo } = response.parameters;
        if (hcFrom && hcTo) {
          router.push(`/?from=${hcFrom}&to=${hcTo}#historical-chart`); 
        } else {
          router.push('/'); 
        }
        break;
      case 'navigateToRatePrediction':
        router.push('/rate-prediction');
        break;
      case 'navigateToCalculator':
        router.push('/calculator');
        break;
      case 'navigateToPersonalFinance':
        router.push('/personal-finance');
        break;
      case 'navigateToRateAlerts':
        router.push('/rate-alerts');
        break;
      case 'navigateToGeoSuggestions':
        router.push('/geo-suggestions');
        break;
      case 'error':
        // Error is shown in dialog
        break;
      default:
        toast({ title: "Unknown Action", description: `The AI suggested an action I don't know: ${response.action}`, variant: "default"});
        break;
    }
  }, [router, toast]);
  
  const handleProcessCommand = useCallback(async (command: string) => {
    console.log("[VoiceAssistant] Received command for processing:", command);
    if (!command.trim()) {
      console.log("[VoiceAssistant] Empty command, resetting state.");
      setAiResponse({ action: "idle", parameters: {}, spokenResponse: "No command heard. Please try again." });
      setIsProcessing(false);
      // setShowDialog(true); // Keep dialog open to show this message.
      return;
    }

    console.log("[VoiceAssistant] Setting isProcessing to true.");
    setIsProcessing(true);
    setAiResponse(null); 

    try {
      console.log("[VoiceAssistant] Calling aiVoiceAssistant flow with command:", command);
      const response = await aiVoiceAssistant({ voiceCommand: command });
      console.log("[VoiceAssistant] AI flow response received:", response);

      setAiResponse(response);
      
      if (response.spokenResponse && window.speechSynthesis && typeof window.speechSynthesis.speak === 'function') {
        console.log("[VoiceAssistant] Speaking AI response:", response.spokenResponse);
        const utterance = new SpeechSynthesisUtterance(response.spokenResponse);
        window.speechSynthesis.speak(utterance);
      } else {
        console.log("[VoiceAssistant] Speech synthesis not available or no spoken response.");
      }
      
      handleAIAction(response);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to process voice command.";
      console.error("[VoiceAssistant] Error in handleProcessCommand:", err); 
      toast({
        title: "AI Processing Error",
        description: errorMessage,
        variant: "destructive",
      });
      setAiResponse({ action: "error", parameters: {}, spokenResponse: `Sorry, I encountered an error: ${errorMessage}` });
    } finally {
      console.log("[VoiceAssistant] handleProcessCommand finally block. Setting isProcessing to false.");
      setIsProcessing(false); 
    }
  }, [toast, handleAIAction]); 

  useEffect(() => {
    // Process only if:
    // 1. There's a non-empty transcript.
    // 2. Not currently listening.
    // 3. Not already processing (state).
    // 4. Transcript is different from the last one processed.
    if (transcript && transcript.trim() && !isListening && !isProcessing && transcript !== prevTranscriptRef.current) {
      console.log("[VoiceAssistant] useEffect: Conditions met. Processing new transcript:", transcript);
      prevTranscriptRef.current = transcript; // Mark as processed for this run
      handleProcessCommand(transcript);
    } else if (transcript && transcript.trim() && !isListening && !isProcessing && transcript === prevTranscriptRef.current) {
      // This log helps understand if we are skipping due to same transcript
      console.log("[VoiceAssistant] useEffect: Transcript is the same as previously processed, skipping re-processing. Transcript:", transcript);
    } else if (isProcessing) {
      console.log("[VoiceAssistant] useEffect: Skipping because isProcessing is true.");
    } else if (isListening) {
      console.log("[VoiceAssistant] useEffect: Skipping because isListening is true.");
    }

  }, [transcript, isListening, isProcessing, handleProcessCommand]);


  const toggleListen = () => {
    if (!isSupported) {
      setAiResponse({ action: "error", parameters: {}, spokenResponse: "Speech recognition is not supported in this browser."});
      setShowDialog(true);
      return;
    }
    if (permissionStatus === 'denied' || permissionStatus === 'unavailable') {
        setAiResponse({ action: "error", parameters: {}, spokenResponse: permissionStatus === 'denied' ? "Microphone access denied. Please enable microphone permissions in browser settings." : "Microphone is unavailable or speech recognition service failed."});
        setShowDialog(true);
        return;
    }

    if (isListening) {
      console.log("[VoiceAssistant] Stopping listening.");
      stopListening();
    } else {
      console.log("[VoiceAssistant] Starting listening.");
      if (typeof clearTranscript === 'function') {
        clearTranscript(); // Ensure transcript is cleared if provided by hook
      }
      prevTranscriptRef.current = null; // Reset acks for new listening session
      setAiResponse(null); 
      setShowDialog(true); 
      startListening();
    }
  };
  
  const getDialogContent = () => {
    if (aiResponse?.action === 'error') {
        return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />{aiResponse.spokenResponse}</p>;
    }
    if (!isSupported) {
      return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />Speech recognition is not supported in this browser.</p>;
    }
    if (permissionStatus === 'denied') {
      return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />Microphone access denied. Please enable microphone permissions in browser settings.</p>;
    }
    if (permissionStatus === 'unavailable') {
      return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />Microphone is unavailable or speech recognition service failed.</p>;
    }
    if (speechError && !(aiResponse?.action === 'error')) { 
        return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />{speechError}</p>;
    }

    if (isListening) {
      return (
        <div className="text-center space-y-3">
          <Mic className="h-12 w-12 mx-auto text-accent animate-pulse" />
          <p className="text-lg font-medium">Listening...</p>
          <Progress value={50} className="w-3/4 mx-auto animate-pulse" />
          {transcript && <p className="text-sm text-muted-foreground italic">"{transcript}"</p>}
        </div>
      );
    }
    // Check isProcessing AND if there's no aiResponse yet to show "Processing"
    // If aiResponse is set, it means processing finished, so show the response instead.
    if (isProcessing && !aiResponse) {
      return (
        <div className="text-center space-y-3">
          <Loader2 className="h-12 w-12 mx-auto text-accent animate-spin" />
          <p className="text-lg font-medium">Processing...</p>
          {transcript && <p className="text-sm text-muted-foreground italic">Command: "{transcript}"</p>}
        </div>
      );
    }
    if (aiResponse) { // If not listening and not processing (or processing done), and there's an AI response
      return (
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Bot className="h-8 w-8 text-accent flex-shrink-0 mt-1" />
            <div>
                <p className="text-lg font-medium">Assistant:</p>
                <p className="text-muted-foreground">{aiResponse.spokenResponse}</p>
            </div>
          </div>
          {transcript && <p className="text-xs text-muted-foreground/70 italic mt-2">Your command: "{transcript}"</p>}
        </div>
      );
    }
    // Default state: ready to listen
    return (
        <div className="text-center space-y-3">
            <Mic className="h-12 w-12 mx-auto text-muted-foreground" />
            <p className="text-lg font-medium">Ready to listen</p>
            <p className="text-sm text-muted-foreground">Click the microphone button below.</p>
        </div>
    );
  };


  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleListen}
        title={isListening ? "Stop listening" : "Activate voice assistant"}
        className={`rounded-full transition-colors duration-300 ${
          isListening ? 'bg-accent/20 text-accent' : 'text-muted-foreground hover:text-accent'
        }`}
      >
        {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        <span className="sr-only">{isListening ? "Stop listening" : "Activate voice assistant"}</span>
      </Button>

      <Dialog open={showDialog} onOpenChange={(isOpen) => {
          setShowDialog(isOpen);
          if (!isOpen) { 
              if (isListening) stopListening();
              //setIsProcessing(false); // Don't abruptly stop processing if dialog is closed externally
          }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
                <Mic className="h-6 w-6 text-accent"/> Voice Assistant
            </DialogTitle>
            <DialogDescription>
              {isListening ? "Listening for your command..." : (isProcessing && !aiResponse) ? "Processing your command..." : aiResponse ? "Here's the response:" : "What can I help you with?"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-6 min-h-[100px] flex items-center justify-center p-3">
            {getDialogContent()}
          </div>

          <DialogFooter className="sm:justify-center">
            <Button type="button" variant="outline" onClick={() => {
                if (isListening) stopListening();
                // setIsProcessing(false); // Don't change processing state here, let the flow finish
                setShowDialog(false);
            }}>
                {isListening || (isProcessing && !aiResponse) ? "Cancel" : "Close"}
            </Button>
            
            { !isListening && !isProcessing && isSupported && permissionStatus === 'granted' && !(aiResponse?.action === 'error' && (aiResponse.spokenResponse.includes('not supported') || aiResponse.spokenResponse.includes('denied') || aiResponse.spokenResponse.includes('unavailable'))) && !speechError && (
                 <Button 
                    type="button" 
                    onClick={toggleListen} 
                    className="bg-accent hover:bg-accent/90 text-accent-foreground"
                 >
                    <Mic className="mr-2 h-5 w-5" /> 
                    Start Listening
                 </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
