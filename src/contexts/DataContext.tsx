import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Card, Creation, Category } from '../lib/types';
import { DataService } from '../services/DataService';

interface DataContextType {
  // State
  cards: Card[];
  filteredCards: Card[];
  creation: Creation | null;
  categories: Category[];
  loading: boolean;
  error: string | null;
  
  // Actions
  setCards: (cards: Card[]) => void;
  setFilteredCards: (cards: Card[]) => void;
  setCreation: (creation: Creation | null) => void;
  setCategories: (categories: Category[]) => void;
  filterCards: (categoryIds: string[]) => void;
  resetFilters: () => void;
  loadCreative: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

interface DataProviderProps {
  children: ReactNode;
  dataService: DataService;
  creationId?: string | null;
  initialCards?: Card[];
  initialCreation?: Creation | null;
  initialCategories?: Category[];
}

export const DataProvider: React.FC<DataProviderProps> = ({ 
  children,
  dataService,
  creationId,
  initialCards = [],
  initialCreation = null,
  initialCategories = [],
}) => {
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [filteredCards, setFilteredCards] = useState<Card[]>(initialCards);
  const [creation, setCreation] = useState<Creation | null>(initialCreation);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load creative from API or globals
   */
  const loadCreative = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      if (creationId) {
        // Load from API
        const result = await dataService.loadCreativeFromApi(creationId);
        setCreation(result.creative);
        setCards(result.cards);
        setFilteredCards(result.cards);
        setCategories(result.categories);
      } else {
        // Load from globals
        const result = dataService.loadCreativeFromGlobals();
        setCreation(result.creative);
        setCards(result.cards);
        setFilteredCards(result.cards);
        setCategories(result.categories);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load creative';
      setError(errorMessage);
      console.error('Error loading creative:', err);
    } finally {
      setLoading(false);
    }
  }, [dataService, creationId]);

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
    loading,
    error,
    setCards,
    setFilteredCards,
    setCreation,
    setCategories,
    filterCards,
    resetFilters,
    loadCreative,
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
