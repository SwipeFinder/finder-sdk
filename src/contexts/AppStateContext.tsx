import React, { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from 'react';
import { Card, SwipeDirection, SwipeHistoryEntry } from '../lib/types';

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
  setLogoVisible: (value: boolean) => void;
  showLogo: (autoHideTimeout?: number) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

interface AppStateProviderProps {
  children: ReactNode;
  initialMuted?: boolean;
  initialVolume?: number;
}

export const AppStateProvider: React.FC<AppStateProviderProps> = ({ 
  children,
  initialMuted = true,
  initialVolume = 0.5,
}) => {
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [swipeHistory, setSwipeHistory] = useState<SwipeHistoryEntry[]>([]);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [demoActive, setDemoActive] = useState<boolean>(true);
  const [noMoreCards, setNoMoreCards] = useState<boolean>(false);
  const [userHasInteracted, setUserHasInteracted] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(initialMuted);
  const [volume, setVolume] = useState<number>(initialVolume);
  const [logoVisible, setLogoVisible] = useState<boolean>(true);
  const logoTimeoutRef = useRef<number | null>(null);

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
   * Show logo with optional auto-hide timeout
   */
  const showLogo = useCallback((autoHideTimeout?: number): void => {
    // Clear any existing timeout
    if (logoTimeoutRef.current !== null) {
      clearTimeout(logoTimeoutRef.current);
      logoTimeoutRef.current = null;
    }

    setLogoVisible(true);

    // Set auto-hide timeout if provided
    if (autoHideTimeout !== undefined && autoHideTimeout > 0) {
      logoTimeoutRef.current = window.setTimeout(() => {
        setLogoVisible(false);
        logoTimeoutRef.current = null;
      }, autoHideTimeout);
    }
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (logoTimeoutRef.current !== null) {
        clearTimeout(logoTimeoutRef.current);
      }
    };
  }, []);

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
    setLogoVisible,
    showLogo,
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
