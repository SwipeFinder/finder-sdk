import React, { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
import { Card } from '../types/card';
import { useData } from './DataContext';
import { isAdCard } from '../guards/cardType.guard';
import {
  CAN_UNMUTE_PROGRAMMATICALLY,
  getActiveVideo,
  onForcedMute,
  playVideo,
} from '../utils/mediaPlayback';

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
  /** Cards the visitor opened (detail view or URL) in this session. */
  clickedCardIds: ReadonlySet<string>;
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
  /** Remember that the visitor opened a card; sent to the recommendation engine with its swipe */
  markCardClicked: (cardId: string) => void;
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
  /** Remove all ad card slots from the feed (e.g. when the ad limit has been reached) */
  removeAdCards: () => void;
  /** Remove a single, not yet swiped ad card from the feed (e.g. when its ad failed to load) */
  removeAdCard: (cardId: string) => void;
  /**
   * Replace the not-yet-shown part of the feed without moving the current position
   * (recommendations). `build` gets the latest cards and current index and returns the new list;
   * it must keep every card up to the current one unchanged.
   */
  replaceUpcomingCards: (build: (cards: Card[], currentCardIndex: number) => Card[]) => void;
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
  const [clickedCardIds, setClickedCardIds] = useState<ReadonlySet<string>>(() => new Set());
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
  const [isInitialMute, setIsInitialMute] = useState<boolean>(true);

  // Refs to always have the latest values available in stable callbacks
  const filteredCardsRef = useRef<Card[]>([]);
  const currentCardIndexRef = useRef<number>(0);

  useEffect(() => { filteredCardsRef.current = filteredCards; }, [filteredCards]);
  useEffect(() => { currentCardIndexRef.current = currentCardIndex; }, [currentCardIndex]);

  useEffect(() => {
    if (isInitiallyLoaded && finder) {
      setVolume(finder.initialVolume);
    }
  }, [isInitiallyLoaded, finder]);

  const isMutedRef = useRef<boolean>(isMuted);
  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);

  // Playback had to fall back to muted (e.g. iOS blocked unmuted playback) — keep the icon in sync
  useEffect(() => onForcedMute(() => {
    isMutedRef.current = true;
    setIsMuted(true);
  }), []);

  // Auto-unmute after the first swipe. Not on iOS WebKit: unmuting outside a user gesture
  // makes it pause the video (or reject play()), so there sound is only enabled via the volume button.
  useEffect(() => {
    if (!CAN_UNMUTE_PROGRAMMATICALLY) return;
    if (currentCardIndex > 0 && isInitialMute && isMuted) {
      setIsMuted(false);
      setIsInitialMute(false);
    }
  }, [currentCardIndex, isInitialMute, isMuted]);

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

  const markCardClicked = useCallback((cardId: string): void => {
    setClickedCardIds(prev => (prev.has(cardId) ? prev : new Set(prev).add(cardId)));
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
    setIsInitialMute(false);
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    // Apply synchronously within the user gesture (required by iOS WebKit to unmute)
    const video = getActiveVideo();
    if (video) {
      video.muted = nextMuted;
      if (!nextMuted && video.paused) playVideo(video).catch(() => {});
    }
    setIsMuted(nextMuted);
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
    setCurrentCardIndex(0);
    setNoMoreCards(false);
  }, []);

  const replaceUpcomingCards = useCallback((build: (cards: Card[], currentCardIndex: number) => Card[]): void => {
    const current = filteredCardsRef.current;
    const index = currentCardIndexRef.current;
    const next = build(current, index);
    if (next === current) return;
    // Never touch what was already shown: the swipe history and summary refer to those cards.
    const prefixIntact = next.length > index && current.slice(0, index + 1).every((card, i) => next[i]?.id === card.id);
    if (!prefixIntact) return;
    filteredCardsRef.current = next;
    setFilteredCards(next);
    setAllCards(next);
  }, []);

  /**
   * Remove all ad card slots from the feed without resetting the current position.
   * Called when the /serve endpoint returns 403 (ad limit reached for this finder).
   */
  const removeAdCards = useCallback((): void => {
    const cards = filteredCardsRef.current;
    const idx = currentCardIndexRef.current;
    // Count how many ad slots precede the current position — removing them shifts the index
    const adCountBeforeCurrent = cards.slice(0, idx).filter(isAdCard).length;
    setFilteredCards(prev => prev.filter(c => !isAdCard(c)));
    setAllCards(prev => prev.filter(c => !isAdCard(c)));
    setCurrentCardIndex(Math.max(0, idx - adCountBeforeCurrent));
  }, []);

  /**
   * Remove one ad card that is still ahead in the stack (or on top), keeping the current
   * position: the cards behind it simply move up. Already swiped cards are left alone.
   * Must not be called mid-swipe, as the pending swipe advances from the pre-removal index.
   */
  const removeAdCard = useCallback((cardId: string): void => {
    const cardIndex = filteredCardsRef.current.findIndex((c) => c.id === cardId);
    if (cardIndex === -1 || cardIndex < currentCardIndexRef.current) return;
    if (!isAdCard(filteredCardsRef.current[cardIndex])) return;
    setFilteredCards(prev => prev.filter(c => c.id !== cardId));
    setAllCards(prev => prev.filter(c => c.id !== cardId));
  }, []);

  /**
   * Update selected categories (UI state only, filtering is done server-side)
   */
  const handleSetSelectedCategories = useCallback((categoryIds: string[]): void => {
    setSelectedCategories(categoryIds);
  }, []);

  const value: AppStateContextType = {
    currentCardIndex,
    swipeHistory,
    clickedCardIds,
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
    replaceUpcomingCards,
    clearSwipeHistory,
    markCardClicked,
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
    setSelectedCategories: handleSetSelectedCategories,
    removeAdCards,
    removeAdCard,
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
