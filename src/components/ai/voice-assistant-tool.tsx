'use client';

import { useState, useEffect, useCallback } from 'react';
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
import { useRouter } from 'next/navigation'; // For navigation actions
import { Progress } from '@/components/ui/progress';


export function VoiceAssistantTool() {
  const {
    isListening,
    transcript,
    error: speechError,
    startListening,
    stopListening,
    isSupported,
    permissionStatus
  } = useSpeechRecognition();
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState<AiVoiceAssistantOutput | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (speechError) {
      toast({
        title: "Voice Assistant Error",
        description: speechError,
        variant: "destructive",
      });
       // If it's a critical error like not-allowed or unavailable, keep dialog open to show error.
      if (speechError.includes('denied') || speechError.includes('not supported')) {
        // Don't auto-close dialog for these errors
      } else {
        // setIsListening(false); // useSpeechRecognition hook manages its own isListening state
        setIsProcessing(false); 
      }
    }
  }, [speechError, toast]);

  const handleAIAction = useCallback((response: AiVoiceAssistantOutput) => {
    switch (response.action) {
      case 'convertCurrency':
        const { amount, fromCurrency, toCurrency } = response.parameters;
        if (amount && fromCurrency && toCurrency) {
          router.push(`/?amount=${amount}&from=${fromCurrency}&to=${toCurrency}`);
          // Fields on the target page should ideally pick up these query params
        } else {
          toast({ title: "Missing Parameters", description: "Could not perform conversion due to missing parameters.", variant: "destructive"});
        }
        break;
      case 'navigateToFavorites':
        router.push('/favorites');
        break;
      // Add more cases for other app navigation/actions
      default:
        // If no specific client action, the spoken response is the primary feedback.
        break;
    }
  }, [router, toast]);
  
  const handleProcessCommand = useCallback(async (command: string) => {
    if (!command.trim()) return;

    setIsProcessing(true);
    setAiResponse(null);
    try {
      const response = await aiVoiceAssistant({ voiceCommand: command });
      setAiResponse(response);
      
      // Speak the response
      if (response.spokenResponse && window.speechSynthesis) {
        const utterance = new SpeechSynthesisUtterance(response.spokenResponse);
        window.speechSynthesis.speak(utterance);
      }
      
      // Handle actions
      handleAIAction(response);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to process voice command.";
      toast({
        title: "AI Processing Error",
        description: errorMessage,
        variant: "destructive",
      });
      setAiResponse({ action: "error", parameters: {}, spokenResponse: `Sorry, I couldn't process that. ${errorMessage}` });
    } finally {
      setIsProcessing(false);
      // Consider closing dialog after a delay or based on action
      // setTimeout(() => setShowDialog(false), 3000); // Example: close after 3s
    }
  }, [toast, handleAIAction]); // setIsProcessing and setAiResponse are stable

  useEffect(() => {
    if (transcript && !isListening && !isProcessing) { // Process when listening stops and transcript is available
      handleProcessCommand(transcript);
    }
  // Adding handleProcessCommand to dependency array as it's now wrapped in useCallback
  }, [transcript, isListening, isProcessing, handleProcessCommand]);


  const toggleListen = () => {
    if (!isSupported) {
      setShowDialog(true); // Show dialog to display "not supported" message
      return;
    }
    if (permissionStatus === 'denied' || permissionStatus === 'unavailable') {
        setShowDialog(true); // Show dialog to display permission/availability error
        return;
    }

    if (isListening) {
      stopListening();
      // Processing will be triggered by useEffect on transcript change
    } else {
      setShowDialog(true);
      setAiResponse(null); // Clear previous AI response
      startListening();
    }
  };
  
  const getDialogContent = () => {
    if (!isSupported) {
      return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />Speech recognition is not supported in this browser.</p>;
    }
    if (permissionStatus === 'denied') {
      return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />Microphone access denied. Please enable microphone permissions in browser settings.</p>;
    }
    if (permissionStatus === 'unavailable') {
      return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />Microphone is unavailable or speech recognition service failed.</p>;
    }
    if (speechError) {
        return <p className="text-destructive"><AlertTriangle className="inline mr-2 h-5 w-5" />{speechError}</p>;
    }

    if (isListening) {
      return (
        <div className="text-center space-y-3">
          <Mic className="h-12 w-12 mx-auto text-accent animate-pulse" />
          <p className="text-lg font-medium">Listening...</p>
          <Progress value={isListening ? 50 : 0} className="w-3/4 mx-auto" />
          {transcript && <p className="text-sm text-muted-foreground italic">"{transcript}"</p>}
        </div>
      );
    }
    if (isProcessing) {
      return (
        <div className="text-center space-y-3">
          <Loader2 className="h-12 w-12 mx-auto text-accent animate-spin" />
          <p className="text-lg font-medium">Processing...</p>
          {transcript && <p className="text-sm text-muted-foreground italic">Command: "{transcript}"</p>}
        </div>
      );
    }
    if (aiResponse) {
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
    // Default state in dialog before listening starts or after an error that clears aiResponse
    return (
        <div className="text-center space-y-3">
            <Mic className="h-12 w-12 mx-auto text-muted-foreground" />
            <p className="text-lg font-medium">Ready to listen</p>
            <p className="text-sm text-muted-foreground">Click the microphone button below or say your command.</p>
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
          if (!isOpen) { // If dialog is closed manually
              if (isListening) stopListening();
              setIsProcessing(false);
          }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
                <Mic className="h-6 w-6 text-accent"/> Voice Assistant
            </DialogTitle>
            <DialogDescription>
              {isListening ? "Listening for your command..." : isProcessing ? "Processing your command..." : aiResponse ? "Here's the response:" : "What can I help you with?"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-6 min-h-[100px] flex items-center justify-center">
            {getDialogContent()}
          </div>

          <DialogFooter className="sm:justify-center">
            {(isListening || isProcessing || (!isSupported || permissionStatus === 'denied' || permissionStatus === 'unavailable' || speechError)) && (
                <Button type="button" variant="outline" onClick={() => {
                    if (isListening) stopListening();
                    setShowDialog(false);
                }}>
                {isListening || isProcessing ? "Cancel" : "Close"}
              </Button>
            )}
            {/* Show main mic button only if supported and permission granted and not currently active */}
            { !isListening && !isProcessing && isSupported && permissionStatus === 'granted' && !speechError && (
                 <Button 
                    type="button" 
                    onClick={toggleListen} 
                    className="bg-accent hover:bg-accent/90 text-accent-foreground"
                    disabled={isListening || isProcessing}
                 >
                    {isListening ? <MicOff className="mr-2 h-5 w-5" /> : <Mic className="mr-2 h-5 w-5" />}
                    {isListening ? "Stop Listening" : "Start Listening"}
                 </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
