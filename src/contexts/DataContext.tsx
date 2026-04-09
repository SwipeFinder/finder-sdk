import React, { createContext, useContext, useState, useCallback, ReactNode, useRef, useEffect } from 'react';
import { Card } from '../types/card';
import { Category } from '../types/category';
import { FinderUIConfig } from '../types/FeedUIConfig';
import { DataService } from '../services/DataService';

interface DataContextType {
  // State
  cards: Card[];
  finder: FinderUIConfig | null;
  categories: Category[];
  loading: boolean;
  error: string | null;
  isInitiallyLoaded: boolean;
  /** Whether preset category IDs were provided via SDK options */
  hasPresetCategories: boolean;
  // Actions
  setCards: (cards: Card[]) => void;
  setFinder: (finder: FinderUIConfig | null) => void;
  setCategories: (categories: Category[]) => void;
  loadFinder: () => Promise<void>;
  loadCardsByCategories: (categoryIds: string[]) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

interface DataProviderProps {
  children: ReactNode;
  dataService: DataService;
  finderId?: string | null;
  backendUrl?: string;
  /** Preset category IDs to force-filter cards from the API */
  presetCategoryIds?: string[];
  initialCards?: Card[];
  initialFinder?: FinderUIConfig | null;
  initialCategories?: Category[];
}

export const DataProvider: React.FC<DataProviderProps> = ({ 
  children,
  dataService,
  finderId,
  backendUrl,
  presetCategoryIds,
  initialCards = [],
  initialFinder = null,
  initialCategories = [],
}) => {
  const hasPresetCategories = Array.isArray(presetCategoryIds) && presetCategoryIds.length > 0;
  const isInitiallyLoaded = useRef<boolean>(false);
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [finder, setFinder] = useState<FinderUIConfig | null>(initialFinder);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load finder from API
   */
  const loadFinder = useCallback(async (): Promise<void> => {
    if (!finderId || !backendUrl) {
      setError('finderId and backendUrl are required to load finder');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await dataService.loadFinderFromApi(finderId, backendUrl, presetCategoryIds);
      setFinder(result.finder);
      setCards(result.cards);
      setCategories(result.categories);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load finder';
      setError(errorMessage);
      console.error('Error loading finder:', err);
    } finally {
      setLoading(false);
      isInitiallyLoaded.current = true;
    }
  }, [dataService, finderId, backendUrl, presetCategoryIds]);

  useEffect(() => {
    loadFinder();
  }, [loadFinder]);

  /**
   * Load cards filtered by categories from API
   */
  const loadCardsByCategories = useCallback(async (categoryIds: string[]): Promise<void> => {
    if (!finderId || !backendUrl) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await dataService.loadCardsByCategories(finderId, backendUrl, categoryIds);
      setCards(result.cards);
      setCategories(result.categories);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load cards';
      setError(errorMessage);
      console.error('Error loading cards by categories:', err);
    } finally {
      setLoading(false);
    }
  }, [dataService, finderId, backendUrl]);

  const value: DataContextType = {
    cards,
    finder,
    categories,
    loading,
    error,
    isInitiallyLoaded: isInitiallyLoaded.current,
    hasPresetCategories,
    setCards,
    setFinder,
    setCategories,
    loadFinder,
    loadCardsByCategories,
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
