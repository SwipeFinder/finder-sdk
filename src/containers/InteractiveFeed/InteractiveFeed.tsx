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
import { useData } from '../../contexts/DataContext';
import { Card, Category, FilterChangeCallback } from '../../lib/types';
import './InteractiveFeed.css';

export interface InteractiveFeedProps extends Omit<SwipeableFeedProps, 'isMuted' | 'volume' | 'cards'> {
  /** Cards to display */
  cards: Card[];
  /** Available categories for filtering */
  categories?: Category[];
  /** Whether volume control is enabled */
  volumeControlEnabled?: boolean;
  /** Volume control position */
  volumeControlPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Whether history button is enabled */
  historyEnabled?: boolean;
  /** History button size in pixels */
  historyButtonSize?: number;
  /** History button color */
  historyButtonColor?: string;
  /** History button position from bottom in pixels */
  historyButtonBottomPosition?: number;
  /** History button position from left in pixels */
  historyButtonLeftPosition?: number;
  /** History button tooltip text */
  historyTooltipText?: string;
  /** History button tooltip text size in pixels */
  historyTooltipTextSize?: number;
  /** History button tooltip text color */
  historyTooltipTextColor?: string;
  /** History button tooltip background color */
  historyTooltipBackgroundColor?: string;
  /** History button tooltip timeout in milliseconds */
  historyTooltipTimeout?: number;
  /** Callback when history button is clicked */
  onOpenHistory?: () => void;
  /** Whether to group history by direction (deprecated - now always uses Summary) */
  historyGroupByDirection?: boolean;
  /** History drawer height */
  historyDrawerHeight?: string;
  /** History drawer max height */
  historyDrawerMaxHeight?: string;
  /** History drawer close button text */
  historyDrawerCloseButtonText?: string;
  /** Callback when a card in history is clicked */
  onHistoryCardClick?: (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => void;
  /** History card item background color */
  historyCardItemBackgroundColor?: string;
  /** History card item text color */
  historyCardItemTextColor?: string;
  /** Whether filters are enabled */
  filtersEnabled?: boolean;
  /** Filters button position from left in percentage */
  filtersButtonLeftPosition?: number;
  /** Filters button position from bottom in percentage */
  filtersButtonBottomPosition?: number;
  /** Filters button text */
  filtersButtonText?: string;
  /** Categories title text */
  filtersCategoriesTitle?: string;
  /** Filters button background color */
  filtersButtonColor?: string;
  /** Filters drawer close button text */
  filtersCloseButtonText?: string;
  /** Callback when filter selection changes */
  onFilterChange?: FilterChangeCallback;
  /** Initial mute state */
  initialMuted?: boolean;
  /** Whether cards counter is enabled */
  cardsCounterEnabled?: boolean;
  /** Cards counter position from bottom in percentage */
  cardsCounterPosition?: number;
  /** Cards counter position from left in percentage */
  cardsCounterLeftPosition?: number;
  /** Cards counter text template (supports {current} and {total} placeholders) */
  cardsCounterText?: string;
  /** Logo auto-hide timeout in milliseconds (0 or undefined = no auto-hide) */
  logoAutoHideTimeout?: number;
  /** Logo visibility state */
  logoVisible?: boolean;
  /** Logo position X in percentage */
  logoPositionX?: number;
  /** Logo position Y in percentage */
  logoPositionY?: number;
  /** Logo size in pixels */
  logoSize?: number;
  /** Logo URL */
  logoUrl?: string;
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
  volumeControlEnabled = true,
  volumeControlPosition = 'top-right',
  historyEnabled = true,
  historyButtonSize = 40,
  historyButtonColor = '#415c77',
  historyButtonBottomPosition = 20,
  historyButtonLeftPosition = 50,
  historyTooltipText,
  historyTooltipTextSize = 12,
  historyTooltipTextColor = '#000000',
  historyTooltipBackgroundColor = '#FFFFFF',
  historyTooltipTimeout = 3000,
  onOpenHistory,
  historyGroupByDirection = false,
  historyDrawerHeight = '70%',
  historyDrawerMaxHeight = '90%',
  historyDrawerCloseButtonText,
  onHistoryCardClick,
  historyCardItemBackgroundColor,
  historyCardItemTextColor,
  filtersEnabled = true,
  filtersButtonLeftPosition,
  filtersButtonBottomPosition,
  filtersButtonText,
  filtersCategoriesTitle,
  filtersButtonColor,
  filtersCloseButtonText,
  onFilterChange,
  onAllCardsSwiped,
  onCardSwiped,
  initialMuted = true,
  cardsCounterEnabled,
  cardsCounterPosition,
  cardsCounterLeftPosition,
  cardsCounterText,
  logoPositionX = 15,
  logoPositionY = 15,
  logoSize = 100,
  logoUrl,
  logoAutoHideTimeout,
  className = '',
  ...restProps
}) => {
  const { currentCardIndex, setCurrentCardIndex, swipeHistory, getCardsByDirection, isMuted, volume, toggleMute, setVolume, showLogo, logoVisible } = useAppState();
  
  useEffect(() => {
    if (logoUrl && logoAutoHideTimeout !== undefined && logoAutoHideTimeout > 0) {
        console.log('showLogo', logoAutoHideTimeout);
      showLogo(logoAutoHideTimeout);
    }
  }, [logoUrl, logoAutoHideTimeout, showLogo]);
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
  const handleFilterChange = useCallback<FilterChangeCallback>((selectedCategoryIds: string[]) => {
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
    return historyEnabled && currentCardIndex > 0;
  }, [historyEnabled, currentCardIndex]);

  // Get history tooltip text from creation if not provided
  const effectiveHistoryTooltipText = useMemo(() => {
    if (historyTooltipText !== undefined) {
      return historyTooltipText;
    }
    return creation?.localHistoryTooltipText || '';
  }, [historyTooltipText, creation]);

  // Get filters configuration from creation if not provided
  const effectiveFiltersEnabled = useMemo(() => {
    if (filtersEnabled !== undefined) {
      return filtersEnabled && (creation?.enableFilters ?? false);
    }
    return creation?.enableFilters ?? false;
  }, [filtersEnabled, creation]);

  const effectiveFiltersButtonText = useMemo(() => {
    return filtersButtonText || 'Filters';
  }, [filtersButtonText]);

  const effectiveFiltersCategoriesTitle = useMemo(() => {
    return filtersCategoriesTitle || 'Categories';
  }, [filtersCategoriesTitle]);

  const effectiveFiltersButtonColor = useMemo(() => {
    return filtersButtonColor || creation?.filtersButtonColor || '#007bff';
  }, [filtersButtonColor, creation]);

  const effectiveFiltersButtonBottomPosition = useMemo(() => {
    return filtersButtonBottomPosition !== undefined
      ? filtersButtonBottomPosition
      : 10; // Default to 10% from bottom
  }, [filtersButtonBottomPosition]);

  const effectiveFiltersButtonLeftPosition = useMemo(() => {
    return filtersButtonLeftPosition !== undefined
      ? filtersButtonLeftPosition
      : 0; // Default to 0% (left)
  }, [filtersButtonLeftPosition]);

  const effectiveFiltersCloseButtonText = useMemo(() => {
    return filtersCloseButtonText || 'Close';
  }, [filtersCloseButtonText]);

  // Get categories from props (creation doesn't have categories property)
  // Get effective categories from props
  const effectiveCategories = useMemo(() => {
    return categories;
  }, [categories]);

  // Get cards counter configuration from creation if not provided
  const effectiveCardsCounterEnabled = useMemo(() => {
    if (cardsCounterEnabled !== undefined) {
      return cardsCounterEnabled && (creation?.enableCardsCounter ?? false);
    }
    return creation?.enableCardsCounter ?? false;
  }, [cardsCounterEnabled, creation]);

  const effectiveCardsCounterPosition = useMemo(() => {
    return cardsCounterPosition !== undefined 
      ? cardsCounterPosition 
      : (creation?.cardsCounterPosition ?? 10);
  }, [cardsCounterPosition, creation]);

  const effectiveCardsCounterLeftPosition = useMemo(() => {
    return cardsCounterLeftPosition !== undefined 
      ? cardsCounterLeftPosition 
      : 0; // Default to 0% (left edge)
  }, [cardsCounterLeftPosition]);

  const effectiveCardsCounterText = useMemo(() => {
    const text = cardsCounterText || creation?.cardsCounterText || 'Card';
    return text;
  }, [cardsCounterText, creation, filteredCards.length, currentCardIndex]);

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
    <div className={`interactive-feed ${className}`.trim()}>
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
      
      <VolumeControl
        volumeControl={volumeControlEnabled}
        size={30}
        isMuted={isMuted}
        volume={volume}
        onToggleMute={toggleMute}
        onVolumeChange={setVolume}
        position={volumeControlPosition}
      />

      {shouldShowHistoryButton && (
        <Positioned
          x={`${historyButtonLeftPosition}%`}
          y={`${100 - historyButtonBottomPosition}%`}
          centered
          zIndex={1000}
        >
          <HistoryButton
            enabled={historyEnabled}
            show={shouldShowHistoryButton}
            buttonSize={historyButtonSize}
            buttonColor={historyButtonColor}
            tooltipText={effectiveHistoryTooltipText}
            tooltipTextSize={historyTooltipTextSize}
            tooltipTextColor={historyTooltipTextColor}
            tooltipBackgroundColor={historyTooltipBackgroundColor}
            tooltipTimeout={historyTooltipTimeout}
            onOpenHistory={handleOpenHistory}
          />
        </Positioned>
      )}

      {effectiveFiltersEnabled && (
        <Positioned
          x={`${effectiveFiltersButtonLeftPosition}%`}
          y={`${100 - effectiveFiltersButtonBottomPosition}%`}
          centered={effectiveFiltersButtonLeftPosition === 50}
          zIndex={1000}
        >
          <FiltersButton
            enabled={effectiveFiltersEnabled}
            buttonText={effectiveFiltersButtonText}
            buttonColor={effectiveFiltersButtonColor}
            onClick={handleOpenFilters}
          />
        </Positioned>
      )}

      <FiltersDrawer
        isOpen={isFiltersDrawerOpen}
        onClose={handleCloseFiltersDrawer}
        categoriesTitle={effectiveFiltersCategoriesTitle}
        categories={effectiveCategories}
        selectedCategories={selectedCategories}
        onFilterChange={handleFilterChange}
        closeButtonText={effectiveFiltersCloseButtonText}
        scoped={true}
      />

      <HistoryDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={handleCloseHistoryDrawer}
        swipeHistory={swipeHistory}
        getCardsByDirection={getCardsByDirection}
        swipeOptions={creation?.swipeOptions}
        height={historyDrawerHeight}
        maxHeight={historyDrawerMaxHeight}
        closeButtonText={historyDrawerCloseButtonText}
        onCardClick={onHistoryCardClick}
        summaryCardItemBackgroundColor={historyCardItemBackgroundColor}
        summaryCardItemTextColor={historyCardItemTextColor}
        summaryTabsBackgroundColor={creation?.summaryTabsBackgroundColor}
        summaryTabsBorderColor={creation?.summaryTabsBorderColor}
        summaryContentBackgroundColor={creation?.summaryContentBackgroundColor}
        summaryEndCardType={creation?.endCardType === 'grid' ? 'grid' : 'list'}
        scoped={true}
      />

      {effectiveCardsCounterEnabled && (
        <Positioned
          x={`${effectiveCardsCounterLeftPosition}%`}
          y={`${100 - effectiveCardsCounterPosition}%`}
          zIndex={100}
        >
          <CardsCounter
            enableCardsCounter={effectiveCardsCounterEnabled}
            cardsCounterText={effectiveCardsCounterText}
            currentCardIndex={currentCardIndex}
            totalCards={filteredCards.length}
          />
        </Positioned>
      )}

      {logoUrl && (
        <Positioned
          x={`${logoPositionX}%`}
          y={`${logoPositionY}%`}
          centered
          zIndex={100}
        >
          <Logo
            logoUrl={logoUrl}
            logoSize={logoSize}
            visible={logoVisible}
          />
        </Positioned>
      )}
    </div>
  );
};
