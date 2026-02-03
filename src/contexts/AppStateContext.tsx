import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Card, SwipeDirection, SwipeHistoryEntry } from '../lib/types';

interface AppStateContextType {
  // State
  currentCardIndex: number;
  swipeHistory: SwipeHistoryEntry[];
  isAnimating: boolean;
  demoActive: boolean;
  noMoreCards: boolean;
  userHasInteracted: boolean;
  
  // Actions
  setCurrentCardIndex: (index: number) => void;
  addSwipeToHistory: (direction: SwipeDirection, card: Card) => void;
  clearSwipeHistory: () => void;
  setIsAnimating: (value: boolean) => void;
  setDemoActive: (value: boolean) => void;
  setNoMoreCards: (value: boolean) => void;
  setUserHasInteracted: (value: boolean) => void;
  getCardsByDirection: (direction: SwipeDirection) => Card[];
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

interface AppStateProviderProps {
  children: ReactNode;
}

export const AppStateProvider: React.FC<AppStateProviderProps> = ({ children }) => {
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [swipeHistory, setSwipeHistory] = useState<SwipeHistoryEntry[]>([]);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [demoActive, setDemoActive] = useState<boolean>(true);
  const [noMoreCards, setNoMoreCards] = useState<boolean>(false);
  const [userHasInteracted, setUserHasInteracted] = useState<boolean>(false);

  /**
   * Adds a swipe to history
   * If card already exists in history, removes previous entry and adds new one
   */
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

  const value: AppStateContextType = {
    currentCardIndex,
    swipeHistory,
    isAnimating,
    demoActive,
    noMoreCards,
    userHasInteracted,
    setCurrentCardIndex,
    addSwipeToHistory,
    clearSwipeHistory,
    setIsAnimating,
    setDemoActive,
    setNoMoreCards,
    setUserHasInteracted,
    getCardsByDirection,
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
