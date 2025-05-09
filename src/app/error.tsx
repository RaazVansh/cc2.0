'use client'; // Error components must be Client Components

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
      <div className="text-center max-w-md p-8 bg-card shadow-xl rounded-lg border border-destructive/50">
        <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-destructive mb-4">Oops! Something went wrong.</h1>
        <p className="text-muted-foreground mb-2">
          We encountered an unexpected issue. Please try again.
        </p>
        {error?.message && (
            <p className="text-sm text-destructive/80 bg-destructive/10 p-2 rounded-md my-4">
                Error details: {error.message}
            </p>
        )}
        <Button
          onClick={
            // Attempt to recover by trying to re-render the segment
            () => reset()
          }
          className="mt-6 bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          Try again
        </Button>
         <Button
          variant="outline"
          onClick={() => window.location.href = '/'}
          className="mt-2 ml-2"
        >
          Go to Homepage
        </Button>
      </div>
    </div>
  );
}
