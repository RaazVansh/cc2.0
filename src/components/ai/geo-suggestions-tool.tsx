'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { geoAwareCurrencySuggestions, GeoAwareCurrencySuggestionsOutput } from '@/ai/flows/geo-aware-currency-suggestions';
import { Loader2, AlertTriangle, MapPin, Compass } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import Link from 'next/link';
import Image from 'next/image';

export function GeoSuggestionsTool() {
  const [suggestions, setSuggestions] = useState<GeoAwareCurrencySuggestionsOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'fetching' | 'success' | 'error'>('idle');
  const { toast } = useToast();

  const fetchSuggestions = async (latitude: number, longitude: number) => {
    setIsLoading(true);
    setError(null);
    setSuggestions(null);

    try {
      const result = await geoAwareCurrencySuggestions({ latitude, longitude });
      setSuggestions(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch geo-aware suggestions.";
      setError(errorMessage);
      toast({
        title: "Suggestion Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetSuggestions = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLocationStatus('error');
      toast({ title: "Geolocation Error", description: "Geolocation is not supported by your browser.", variant: "destructive" });
      return;
    }

    setLocationStatus('fetching');
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationStatus('success');
        fetchSuggestions(position.coords.latitude, position.coords.longitude);
      },
      (err) => {
        let message = "Could not get your location. ";
        switch(err.code) {
            case err.PERMISSION_DENIED:
                message += "Please allow location access.";
                break;
            case err.POSITION_UNAVAILABLE:
                message += "Location information is unavailable.";
                break;
            case err.TIMEOUT:
                message += "The request to get user location timed out.";
                break;
            default:
                message += "An unknown error occurred.";
                break;
        }
        setError(message);
        setLocationStatus('error');
        setIsLoading(false);
        toast({ title: "Location Error", description: message, variant: "destructive" });
      }
    );
  };

  return (
    <Card className="w-full max-w-lg mx-auto shadow-xl rounded-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-center text-primary flex items-center justify-center gap-2">
            <MapPin className="h-7 w-7 text-accent" /> Geo-Aware Suggestions
        </CardTitle>
        <CardDescription className="text-center text-muted-foreground">
          Get currency suggestions based on your current geographic location.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <Button onClick={handleGetSuggestions} disabled={isLoading || locationStatus === 'fetching'} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-3 rounded-md">
          {isLoading || locationStatus === 'fetching' ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <Compass className="mr-2 h-5 w-5" />
          )}
          {locationStatus === 'fetching' ? 'Fetching Location...' : isLoading ? 'Getting Suggestions...' : 'Get Suggestions'}
        </Button>

        {error && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        {suggestions && (
          <div className="mt-6 space-y-4 p-4 bg-secondary/30 rounded-lg shadow-inner">
            <h3 className="text-lg font-semibold text-primary">Suggested Currencies:</h3>
            <ul className="space-y-2">
              {suggestions.suggestedCurrencies.map(currencyCode => (
                <li key={currencyCode} className="flex items-center justify-between p-3 bg-background rounded-md shadow-sm">
                  <div className="flex items-center gap-2">
                     <Image 
                        data-ai-hint="currency globe"
                        src={`https://picsum.photos/seed/${currencyCode}/40/40`} 
                        alt={`${currencyCode} icon`} 
                        width={24} 
                        height={24} 
                        className="rounded-full"
                      />
                    <span className="font-medium text-primary">{currencyCode}</span>
                  </div>
                  <Button asChild variant="link" size="sm" className="text-accent px-1">
                    <Link href={`/?to=${currencyCode}`}>Convert to {currencyCode}</Link>
                  </Button>
                </li>
              ))}
            </ul>
            {suggestions.reason && (
              <div>
                <h4 className="text-md font-semibold text-primary mt-3">Reasoning:</h4>
                <p className="text-sm text-muted-foreground italic p-2 bg-background/50 rounded-sm">{suggestions.reason}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
