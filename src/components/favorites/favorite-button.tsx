'use client';

import { Button } from '@/components/ui/button';
import { Star, Heart } from 'lucide-react'; // Using Heart for a filled look
import { useFavorites } from '@/hooks/use-favorites';
import { useToast } from "@/hooks/use-toast";

interface FavoriteButtonProps {
  from: string;
  to: string;
}

export function FavoriteButton({ from, to }: FavoriteButtonProps) {
  const { addFavorite, removeFavorite, isFavorite, loading } = useFavorites();
  const { toast } = useToast();
  
  if (loading) {
    return <Button variant="outline" size="icon" disabled><Star className="h-4 w-4" /></Button>;
  }

  const currentlyFavorite = isFavorite(from, to);

  const handleToggleFavorite = () => {
    if (currentlyFavorite) {
      removeFavorite(`${from}-${to}`);
      toast({ title: "Removed from Favorites", description: `${from} to ${to} pair removed.`});
    } else {
      addFavorite({ from, to });
      toast({ title: "Added to Favorites", description: `${from} to ${to} pair added.`});
    }
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleToggleFavorite}
      aria-pressed={currentlyFavorite}
      title={currentlyFavorite ? "Remove from favorites" : "Add to favorites"}
      className={currentlyFavorite ? "text-accent border-accent hover:bg-accent/10" : "text-muted-foreground hover:text-accent"}
    >
      {currentlyFavorite ? <Heart className="h-4 w-4 fill-accent" /> : <Star className="h-4 w-4" />}
      <span className="sr-only">{currentlyFavorite ? "Remove from favorites" : "Add to favorites"}</span>
    </Button>
  );
}
