import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Card } from '../types/card';
import { useData } from './DataContext';

type SwipeDirection = 'left' | 'right' | 'up' | 'down';
type SwipeHistoryEntry = {
  direction: SwipeDirection;
  card: Card;
  timestamp: number;
};

interface AppStateContextType {
  // State
  currentCardIndex: number;
  swipeHistory: SwipeHistoryEntry[];
  isAnimating: boolean;
  demoActive: boolean;
  noMoreCards: boolean;
  userHasInteracted: boolean;
  isMuted: boolean;
  volume: number;
  logoVisible: boolean;
  allCards: Card[];
  filteredCards: Card[];
  selectedCategories: string[];
  // Actions
  setCurrentCardIndex: (index: number) => void;
  addSwipeToHistory: (direction: SwipeDirection, card: Card) => void;
  clearSwipeHistory: () => void;
  setIsAnimating: (value: boolean) => void;
  setDemoActive: (value: boolean) => void;
  setNoMoreCards: (value: boolean) => void;
  setUserHasInteracted: (value: boolean) => void;
  getCardsByDirection: (direction: SwipeDirection) => Card[];
  setIsMuted: (value: boolean) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  showLogo: (timeout: number) => void;
  setCards: (cards: Card[]) => void;
  setSelectedCategories: (categoryIds: string[]) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

interface AppStateProviderProps {
  children: ReactNode;
}

export const AppStateProvider: React.FC<AppStateProviderProps> = ({ 
  children
}) => {
  const { finder, isInitiallyLoaded } = useData();
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [swipeHistory, setSwipeHistory] = useState<SwipeHistoryEntry[]>([]);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [demoActive, setDemoActive] = useState<boolean>(true);
  const [noMoreCards, setNoMoreCards] = useState<boolean>(false);
  const [userHasInteracted, setUserHasInteracted] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(0.5);
  const [logoVisible, setLogoVisible] = useState<boolean>(true);
  const [allCards, setAllCards] = useState<Card[]>([]);
  const [filteredCards, setFilteredCards] = useState<Card[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  /**
   * Adds a swipe to history
   * If card already exists in history, removes previous entry and adds new one
   */



  // Apply initial volume from finder config.
  // Video always starts muted (required by browser autoplay policy),
  // so we only update the volume level here — isMuted stays true.
  useEffect(() => {
    if (isInitiallyLoaded && finder) {
      setVolume(finder.initialVolume);
    }
  }, [isInitiallyLoaded, finder]);

  const addSwipeToHistory = useCallback((direction: SwipeDirection, card: Card): void => {
    setSwipeHistory(prev => {
      // Check if card already exists in history
      const existingEntryIndex = prev.findIndex(entry =>
        entry.card.id && card.id && entry.card.id === card.id
      );

      // Remove existing entry if found
      const updatedHistory = existingEntryIndex !== -1
        ? prev.filter((_, index) => index !== existingEntryIndex)
        : prev;

      // Add new entry
      const entry: SwipeHistoryEntry = {
        direction,
        card,
        timestamp: Date.now()
      };

      return [...updatedHistory, entry];
    });
  }, []);

  /**
   * Clears swipe history
   */
  const clearSwipeHistory = useCallback((): void => {
    setSwipeHistory([]);
  }, []);

  /**
   * Gets cards by swipe direction
   */
  const getCardsByDirection = useCallback((direction: SwipeDirection): Card[] => {
    return swipeHistory
      .filter(entry => entry.direction === direction)
      .map(entry => entry.card);
  }, [swipeHistory]);

  /**
   * Toggle mute state
   */
  const toggleMute = useCallback((): void => {
    setIsMuted(prev => !prev);
  }, []);

  /**
   * Set volume
   */
  const handleVolumeChange = useCallback((newVolume: number): void => {
    setVolume(newVolume);
  }, []);

  /**
   * Show logo
   */
  const showLogo = useCallback((timeout: number): void => {
    setTimeout(() => {
      setLogoVisible(true);
    }, timeout);
  }, []);

  /**
   * Set cards and update filtered cards
   */
  const setCards = useCallback((cards: Card[]): void => {
    setAllCards(cards);
    setFilteredCards(cards);
    setSelectedCategories([]); // Reset selected categories when cards change
  }, []);

  /**
   * Update filtered cards when selected categories change
   */
  useEffect(() => {
    let newFilteredCards: Card[];
    if (selectedCategories.length === 0) {
      // If no categories selected, show all cards
      newFilteredCards = [...allCards];
    } else {
      // Filter cards by selected categories
      newFilteredCards = allCards.filter(card => {
        return card.categoryIds && card.categoryIds.some(categoryId => selectedCategories.includes(categoryId));
      });
    }
    setFilteredCards(newFilteredCards);
    
    // Reset current card index when filters change (only if we have cards)
    if (allCards.length > 0) {
      setCurrentCardIndex(0);
    }
  }, [selectedCategories, allCards]);

  const value: AppStateContextType = {
    currentCardIndex,
    swipeHistory,
    isAnimating,
    demoActive,
    noMoreCards,
    userHasInteracted,
    isMuted,
    volume,
    logoVisible,
    allCards,
    filteredCards,
    selectedCategories,
    setCurrentCardIndex,
    addSwipeToHistory,
    clearSwipeHistory,
    setIsAnimating,
    setDemoActive,
    setNoMoreCards,
    setUserHasInteracted,
    getCardsByDirection,
    setIsMuted,
    setVolume: handleVolumeChange,
    toggleMute,
    showLogo,
    setCards,
    setSelectedCategories,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

/**
 * Hook to access AppStateContext
 */
export const useAppState = (): AppStateContextType => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};
