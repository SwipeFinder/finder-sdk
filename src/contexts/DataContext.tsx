import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Card, Creation, Category } from '../lib/types';

interface DataContextType {
  // State
  cards: Card[];
  filteredCards: Card[];
  creation: Creation | null;
  categories: Category[];
  
  // Actions
  setCards: (cards: Card[]) => void;
  setFilteredCards: (cards: Card[]) => void;
  setCreation: (creation: Creation | null) => void;
  setCategories: (categories: Category[]) => void;
  filterCards: (categoryIds: string[]) => void;
  resetFilters: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

interface DataProviderProps {
  children: ReactNode;
  initialCards?: Card[];
  initialCreation?: Creation | null;
  initialCategories?: Category[];
}

export const DataProvider: React.FC<DataProviderProps> = ({ 
  children,
  initialCards = [],
  initialCreation = null,
  initialCategories = [],
}) => {
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [filteredCards, setFilteredCards] = useState<Card[]>(initialCards);
  const [creation, setCreation] = useState<Creation | null>(initialCreation);
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  /**
   * Filters cards by category IDs
   */
  const filterCards = useCallback((categoryIds: string[]): void => {
    if (categoryIds.length === 0) {
      setFilteredCards(cards);
    } else {
      const filtered = cards.filter(card => 
        card.categoryId && categoryIds.includes(card.categoryId)
      );
      setFilteredCards(filtered);
    }
  }, [cards]);

  /**
   * Resets filters to show all cards
   */
  const resetFilters = useCallback((): void => {
    setFilteredCards(cards);
  }, [cards]);

  const value: DataContextType = {
    cards,
    filteredCards,
    creation,
    categories,
    setCards,
    setFilteredCards,
    setCreation,
    setCategories,
    filterCards,
    resetFilters,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

/**
 * Hook to access DataContext
 */
export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
