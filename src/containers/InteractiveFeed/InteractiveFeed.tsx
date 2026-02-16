import React, { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { SwipeableFeed, SwipeableFeedProps } from '../SwipeableFeed/SwipeableFeed';
import { VolumeControl } from '../../components/VolumeControl/VolumeControl';
import { HistoryButton } from '../../components/HistoryButton/HistoryButton';
import { HistoryDrawer } from '../../components/HistoryDrawer/HistoryDrawer';
import { FiltersButton } from '../../components/FiltersButton/FiltersButton';
import { FiltersDrawer } from '../../components/FiltersDrawer/FiltersDrawer';
import { CardsCounter } from '../../components/CardsCounter/CardsCounter';
import { Logo } from '../../components/Logo/Logo';
import { Positioned } from '../../components/Positioned/Positioned';
import { useAppState } from '../../contexts/AppStateContext';
import { Card } from '../../types/card';
import { Category } from '../../types/category';
import { CardsCounterUIConfig, NavigationUIConfig, SummaryUIConfig, LogoUIConfig, HistoryUIConfig, FiltersUIConfig, VolumeControlUIConfig } from '../../types/FeedUIConfig';
import styles from './InteractiveFeed.module.css';

export interface InteractiveFeedProps extends Omit<SwipeableFeedProps, 'isMuted' | 'volume' | 'cards'> {
  /** Cards to display */
  cards: Card[];
  /** Available categories for filtering */
  categories?: Category[];
  /** History UI configuration */
  historyUIConfig: HistoryUIConfig;
  /** Callback when history button is clicked */
  onOpenHistory?: () => void;
  /** Callback when a card in history is clicked */
  onHistoryCardClick?: (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => void;
  /** Callback when filter selection changes */
  onFilterChange?: (selectedCategoryIds: string[]) => void;
  /** Initial mute state */
  initialMuted?: boolean;
  /** Filters UI configuration */
  filtersUIConfig: FiltersUIConfig;
  /** Volume control UI configuration */
  volumeControlUIConfig: VolumeControlUIConfig;
  /** Cards counter UI configuration */
  cardsCounterUIConfig: CardsCounterUIConfig;
  /** Navigation UI configuration */
  navigationUIConfig: NavigationUIConfig;
  /** Summary UI configuration */
  summaryUIConfig: SummaryUIConfig;
  /** Logo UI configuration */
  logoUIConfig: LogoUIConfig;
  /** Additional CSS class name */
  className?: string;
}

/**
 * InteractiveFeed - Wrapper container that combines SwipeableFeed, VolumeControl, HistoryButton, and FiltersButton
 * Manages state coordination between all components
 */
export const InteractiveFeed: React.FC<InteractiveFeedProps> = ({
  cards: initialCards,
  categories = [],
  creation,
  buttonStyle = 'vertical-emojis',
  maxVisibleCards = 2,
  volumeControlUIConfig,
  historyUIConfig,
  onOpenHistory,
  onHistoryCardClick,
  filtersUIConfig,
  onFilterChange,
  onAllCardsSwiped,
  onCardSwiped,
  initialMuted = true,
  cardsCounterUIConfig,
  navigationUIConfig,
  summaryUIConfig,
  logoUIConfig,
  className = '',
  ...restProps
}) => {
  const { currentCardIndex, setCurrentCardIndex, swipeHistory, getCardsByDirection, isMuted, volume, toggleMute, setVolume, showLogo, logoVisible } = useAppState();

  useEffect(() => {
    if (logoUIConfig?.url && logoUIConfig.autoHideTimeout > 0) {
      showLogo(logoUIConfig.autoHideTimeout);
    }
  }, [logoUIConfig, showLogo]);
  // State for all cards (unfiltered) and filtered cards
  const [allCards, setAllCards] = useState<Card[]>(initialCards);
  const [filteredCards, setFilteredCards] = useState<Card[]>(initialCards);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // State for history drawer
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);

  // State for filters drawer
  const [isFiltersDrawerOpen, setIsFiltersDrawerOpen] = useState(false);

  // Update filtered cards when initial cards change
  useEffect(() => {
    setAllCards(initialCards);
    setFilteredCards(initialCards);
    setSelectedCategories([]); // Reset selected categories when cards change
  }, [initialCards]);

  // Handle filter changes
  const handleFilterChange = useCallback((selectedCategoryIds: string[]) => {
    setSelectedCategories(selectedCategoryIds);

    // Filter cards based on selected categories
    let newFilteredCards: Card[];
    if (selectedCategoryIds.length === 0) {
      // If no categories selected, show all cards
      newFilteredCards = [...allCards];
    } else {
      // Filter cards by selected categories
      newFilteredCards = allCards.filter(card => {
        return card.categoryId && selectedCategoryIds.includes(card.categoryId);
      });
    }

    setFilteredCards(newFilteredCards);

    // Reset current card index when filters change
    setCurrentCardIndex(0);

    // Call external callback if provided
    if (onFilterChange) {
      onFilterChange(selectedCategoryIds);
    }
  }, [allCards, setCurrentCardIndex, onFilterChange]);

  // Show history button after first swipe (when currentCardIndex > 0)
  const shouldShowHistoryButton = useMemo(() => {
    return currentCardIndex > 0;
  }, [currentCardIndex]);

  // Get categories from props (creation doesn't have categories property)
  // Get effective categories from props
  const effectiveCategories = useMemo(() => {
    return categories;
  }, [categories]);
  // Handle history button click
  const handleOpenHistory = useCallback(() => {
    setIsHistoryDrawerOpen(true);
    if (onOpenHistory) {
      onOpenHistory();
    }
  }, [onOpenHistory]);

  // Handle history drawer close
  const handleCloseHistoryDrawer = useCallback(() => {
    setIsHistoryDrawerOpen(false);
  }, []);

  // Handle filters button click
  const handleOpenFilters = useCallback(() => {
    setIsFiltersDrawerOpen(true);
  }, []);

  // Handle filters drawer close
  const handleCloseFiltersDrawer = useCallback(() => {
    setIsFiltersDrawerOpen(false);
  }, []);

  return (
    <div className={styles.interactiveFeed}>
      <SwipeableFeed
        cards={filteredCards}
        creation={creation}
        buttonStyle={buttonStyle}
        maxVisibleCards={maxVisibleCards}
        isMuted={isMuted}
        volume={volume}
        onAllCardsSwiped={onAllCardsSwiped}
        onCardSwiped={onCardSwiped}
        {...restProps}
      />

      {volumeControlUIConfig.enabled && (
        <VolumeControl
          volumeControlUIConfig={volumeControlUIConfig}
          isMuted={isMuted}
          volume={volume}
          onToggleMute={toggleMute}
          onVolumeChange={setVolume}
        />
      )}

      {historyUIConfig.enabled && (
        <Positioned
          x={`${historyUIConfig.buttonLeftPosition}%`}
          y={`${100 - historyUIConfig.buttonBottomPosition}%`}
          centered
          zIndex={1000}
        >
          <HistoryButton
            historyUIConfig={historyUIConfig}
            show={shouldShowHistoryButton}
            onOpenHistory={handleOpenHistory}
          />
        </Positioned>
      )}

      {filtersUIConfig.enabled && (
        <Positioned
          x={`${filtersUIConfig.buttonLeftPosition}%`}
          y={`${100 - filtersUIConfig.buttonBottomPosition}%`}
          centered={filtersUIConfig.buttonLeftPosition === 50}
          zIndex={1000}
        >
          <FiltersButton
            filtersUIConfig={filtersUIConfig}
            onClick={handleOpenFilters}
          />
        </Positioned>
      )}

      {filtersUIConfig.enabled && (
        <FiltersDrawer
          isOpen={isFiltersDrawerOpen}
          onClose={handleCloseFiltersDrawer}
          filtersUIConfig={filtersUIConfig}
          categories={effectiveCategories}
          selectedCategories={selectedCategories}
          onFilterChange={handleFilterChange}
          scoped={true}
        />
      )}

      {historyUIConfig.enabled && (
        <HistoryDrawer
          isOpen={isHistoryDrawerOpen}
          onClose={handleCloseHistoryDrawer}
          swipeHistory={swipeHistory}
          getCardsByDirection={getCardsByDirection}
          historyUIConfig={historyUIConfig}
          navigationUIConfig={navigationUIConfig}
          summaryUIConfig={summaryUIConfig}
          onCardClick={onHistoryCardClick}
          scoped={true}
        />
      )}

      {cardsCounterUIConfig.enabled && (
        <Positioned
          x={`${cardsCounterUIConfig.positionLeft}%`}
          y={`${100 - cardsCounterUIConfig.positionBottom}%`}
          zIndex={100}
        >
          <CardsCounter
            cardsCounterUIConfig={cardsCounterUIConfig}
            currentCardIndex={currentCardIndex}
            totalCards={filteredCards.length}
          />
        </Positioned>
      )}

      {logoUIConfig.enabled && (
        <Positioned
          x={`${logoUIConfig.positionX}%`}
          y={`${logoUIConfig.positionY}%`}
          centered
          zIndex={100}
        >
          <Logo
            logoUIConfig={logoUIConfig}
            visible={logoVisible}
          />
        </Positioned>
      )}
    </div>
  );
};
