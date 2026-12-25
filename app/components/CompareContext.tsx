'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import type { PokemonSummary } from '../lib/types';

interface CompareContextValue {
  items: PokemonSummary[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  toggleItem: (pokemon: PokemonSummary) => void;
  removeItem: (id: number) => void;
  clearItems: () => void;
  isSelected: (id: number) => boolean;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<PokemonSummary[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleItem = useCallback((pokemon: PokemonSummary) => {
    setItems((prev) => {
      const exists = prev.some((p) => p.id === pokemon.id);
      if (exists) {
        return prev.filter((p) => p.id !== pokemon.id);
      }
      if (prev.length >= 2) {
        setDrawerOpen(true);
        return [prev[1], pokemon];
      }
      const next = [...prev, pokemon];
      if (next.length === 2) {
        setDrawerOpen(true);
      }
      return next;
    });
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearItems = useCallback(() => {
    setItems([]);
  }, []);

  const isSelected = useCallback(
    (id: number) => items.some((p) => p.id === id),
    [items]
  );

  return (
    <CompareContext.Provider
      value={{
        items,
        drawerOpen,
        setDrawerOpen,
        toggleItem,
        removeItem,
        clearItems,
        isSelected,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare deve ser usado dentro de CompareProvider');
  }
  return ctx;
}
