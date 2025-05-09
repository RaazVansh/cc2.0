'use client';

import { useState, useEffect, useCallback } from 'react';
import type { FavoritePair } from '@/lib/types';

const FAVORITES_STORAGE_KEY = 'swiftConvertFavorites';

interface UseFavoritesReturn {
  favorites: FavoritePair[];
  addFavorite: (pair: Omit<FavoritePair, 'id'>) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (from: string, to: string) => boolean;
  loading: boolean;
}

export function useFavorites(): UseFavoritesReturn {
  const [favorites, setFavorites] = useState<FavoritePair[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (error) {
      console.error("Failed to load favorites from localStorage", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveFavorites = useCallback((updatedFavorites: FavoritePair[]) => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updatedFavorites));
      setFavorites(updatedFavorites);
    } catch (error) {
      console.error("Failed to save favorites to localStorage", error);
    }
  }, []);

  const addFavorite = useCallback((pair: Omit<FavoritePair, 'id'>) => {
    if (!pair.from || !pair.to || pair.from === pair.to) return;
    
    const newFavorite: FavoritePair = { ...pair, id: `${pair.from}-${pair.to}` };
    // Prevent duplicates
    if (!favorites.find(fav => fav.id === newFavorite.id)) {
      const updatedFavorites = [...favorites, newFavorite];
      saveFavorites(updatedFavorites);
    }
  }, [favorites, saveFavorites]);

  const removeFavorite = useCallback((id: string) => {
    const updatedFavorites = favorites.filter(fav => fav.id !== id);
    saveFavorites(updatedFavorites);
  }, [favorites, saveFavorites]);

  const isFavorite = useCallback((from: string, to: string): boolean => {
    const id = `${from}-${to}`;
    return favorites.some(fav => fav.id === id);
  }, [favorites]);

  return { favorites, addFavorite, removeFavorite, isFavorite, loading };
}
