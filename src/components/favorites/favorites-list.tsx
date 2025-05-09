'use client';

import { useFavorites } from '@/hooks/use-favorites';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRightLeft, Trash2, StarOff, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export function FavoritesList() {
  const { favorites, removeFavorite, loading } = useFavorites();

  if (loading) {
    return (
        <div className="flex items-center justify-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
            <p className="ml-2 text-muted-foreground">Loading favorites...</p>
        </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <Card className="w-full max-w-md mx-auto shadow-lg rounded-lg">
        <CardHeader>
          <CardTitle className="text-xl text-center text-primary">Your Favorite Pairs</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-10">
          <StarOff className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">You haven&apos;t favorited any currency pairs yet.</p>
          <p className="text-sm text-muted-foreground/80">Add some from the converter!</p>
          <Button asChild variant="link" className="mt-4 text-accent">
            <Link href="/">Go to Converter</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {favorites.map(pair => (
        <Card key={pair.id} className="shadow-md rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-200">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Image 
                data-ai-hint="currency exchange"
                src={`https://picsum.photos/seed/${pair.from}/40/40`} 
                alt={`${pair.from} flag`} 
                width={32} height={32} 
                className="rounded-full" 
              />
              <span className="font-mono text-lg font-medium text-primary">{pair.from}</span>
              <ArrowRightLeft className="h-5 w-5 text-muted-foreground" />
              <span className="font-mono text-lg font-medium text-primary">{pair.to}</span>
              <Image 
                data-ai-hint="money transfer"
                src={`https://picsum.photos/seed/${pair.to}/40/40`} 
                alt={`${pair.to} flag`} 
                width={32} height={32} 
                className="rounded-full" 
              />
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="text-accent border-accent hover:bg-accent/10">
                <Link href={`/?from=${pair.from}&to=${pair.to}`}>Convert</Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={() => removeFavorite(pair.id)} className="text-destructive hover:bg-destructive/10" title="Remove from favorites">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
