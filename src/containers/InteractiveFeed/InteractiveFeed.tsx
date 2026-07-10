import React, { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { SwipeableFeed, SwipeableFeedProps } from '../../components/SwipeableFeed/SwipeableFeed';
import { VolumeControl } from '../../components/VolumeControl/VolumeControl';
import { HistoryButton } from '../../components/HistoryButton/HistoryButton';
import { HistoryDrawer } from '../../components/HistoryDrawer/HistoryDrawer';
import { FiltersButton } from '../../components/FiltersButton/FiltersButton';
import { FiltersDrawer } from '../../components/FiltersDrawer/FiltersDrawer';
import { CardsCounter } from '../../components/CardsCounter/CardsCounter';
import { Logo } from '../../components/Logo/Logo';
import { Positioned } from '../../components/Positioned/Positioned';
import { useAppState } from '../../contexts/AppStateContext';
import { useMonitoring } from '../../contexts/MonitoringContext';
import { useData } from '../../contexts/DataContext';
import { Card } from '../../types/card';
import { Category } from '../../types/category';
import { CardsCounterUIConfig, NavigationUIConfig, SummaryUIConfig, LogoUIConfig, HistoryUIConfig, FiltersUIConfig, VolumeControlUIConfig, FinderUIConfig } from '../../types/FeedUIConfig';
import { UrlButton } from '../../components/UrlButton/UrlButton';
import { Loader } from '../../components/Loader/Loader';
import styles from './InteractiveFeed.module.css';
import { useUI } from '../../contexts/UIContext';
import { isAdCard } from '../../guards/cardType.guard';

export interface InteractiveFeedProps extends Omit<
  SwipeableFeedProps,
  | 'cards'
  | 'isMuted'
  | 'volume'
  | 'currentCardIndex'
  | 'setCurrentCardIndex'
  | 'addSwipeToHistory'
  | 'setIsAnimating'
  | 'isAnimating'
  | 'setNoMoreCards'
  | 'sendSwipeEvent'
  | 'sendImpressionEvent'
  | 'startCardImpression'
  | 'tutorialVisible'
> {
  /** Cards to display */
  cards: Card[];
  /** Available categories for filtering */
  categories?: Category[];
  /** Finder UI configuration */
  finderUiConfig: FinderUIConfig;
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
  onFilterChange?: (selectedCategoryIds: string[], prompt?: string) => void;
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
  finderUiConfig,
  maxVisibleCards = 2,
  volumeControlUIConfig,
  historyUIConfig,
  onOpenHistory,
  onHistoryCardClick,
  filtersUIConfig,
  onFilterChange,
  onAllCardsSwiped,
  onCardSwiped,
  cardsCounterUIConfig,
  navigationUIConfig,
  summaryUIConfig,
  logoUIConfig,
  id
}) => {
  const { 
    currentCardIndex, 
    setCurrentCardIndex, 
    swipeHistory, 
    getCardsByDirection, 
    isMuted, 
    volume, 
    toggleMute, 
    setVolume, 
    showLogo, 
    logoVisible,
    filteredCards,
    selectedCategories,
    setCards,
    setSelectedCategories,
    addSwipeToHistory,
    setIsAnimating,
    isAnimating,
    setNoMoreCards,
  } = useAppState();

  const {
    sendSwipeEvent,
    sendImpressionEvent,
    startCardImpression,
  } = useMonitoring();

  const { tutorialVisible, hideTutorial, isFiltersDrawerOpen, openFiltersDrawer, closeFiltersDrawer } = useUI();

  const { loadCardsByCategories, hasPresetCategories, loading } = useData();

  useEffect(() => {
    if (logoUIConfig?.url && logoUIConfig.autoHideTimeout > 0) {
      showLogo(logoUIConfig.autoHideTimeout);
    }
  }, [logoUIConfig, showLogo]);

  // Update cards in context when initial cards change
  useEffect(() => {
    setCards(initialCards);
  }, [initialCards, setCards]);

  // State for history drawer
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);

  // State for filters drawer
  // (managed by UIContext: isFiltersDrawerOpen, openFiltersDrawer, closeFiltersDrawer)

  // Handle filter changes — fetch filtered cards from API
  const handleFilterChange = useCallback(async (selectedCategoryIds: string[], prompt?: string) => {
    setSelectedCategories(selectedCategoryIds);

    // Fetch filtered cards from API
    await loadCardsByCategories(selectedCategoryIds, prompt);

    // Call external callback if provided
    if (onFilterChange) {
      onFilterChange(selectedCategoryIds, prompt);
    }
  }, [setSelectedCategories, loadCardsByCategories, onFilterChange]);

  // Show history button after first swipe (when currentCardIndex > 0)
  const shouldShowHistoryButton = useMemo(() => {
    return currentCardIndex > 0;
  }, [currentCardIndex]);

  // Hide volume control (and other ad-specific UI) as soon as the swipe is committed.
  // When isAnimating is true the previous card is flying out — the next card is already
  // the effective active card, so we look one index ahead.
  const isCurrentCardAd = useMemo(() => {
    const effectiveIndex = isAnimating ? currentCardIndex + 1 : currentCardIndex;
    const currentCard = filteredCards[effectiveIndex];
    return currentCard ? isAdCard(currentCard) : false;
  }, [filteredCards, currentCardIndex, isAnimating]);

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
    openFiltersDrawer();
  }, [openFiltersDrawer]);

  // Handle filters drawer close
  const handleCloseFiltersDrawer = useCallback(() => {
    closeFiltersDrawer();
  }, [closeFiltersDrawer]);

  return (
    <div className={styles.interactiveFeed}>
      <SwipeableFeed
        cards={filteredCards}
        finderUiConfig={finderUiConfig}
        maxVisibleCards={maxVisibleCards}
        isMuted={isMuted}
        volume={volume}
        currentCardIndex={currentCardIndex}
        tutorialVisible={tutorialVisible}
        hideTutorial={hideTutorial}
        setCurrentCardIndex={setCurrentCardIndex}
        addSwipeToHistory={addSwipeToHistory}
        setIsAnimating={setIsAnimating}
        isAnimating={isAnimating}
        setNoMoreCards={setNoMoreCards}
        sendSwipeEvent={sendSwipeEvent}
        sendImpressionEvent={sendImpressionEvent}
        startCardImpression={startCardImpression}
        onAllCardsSwiped={onAllCardsSwiped}
        onCardSwiped={onCardSwiped}
        id={id}
      />

      {volumeControlUIConfig.enabled && (
        <VolumeControl
          volumeControlUIConfig={volumeControlUIConfig}
          isMuted={isMuted}
          volume={volume}
          visible={!isCurrentCardAd}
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

      {filtersUIConfig.enabled && !hasPresetCategories && (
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

      {!hasPresetCategories && (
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

      {finderUiConfig.urlButton && (
        <div
          style={{
            position: 'absolute',
            bottom: finderUiConfig.urlButton.positionBottom,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
          }}
        >
          <UrlButton
            config={finderUiConfig.urlButton}
            url={'url' in (filteredCards[currentCardIndex] ?? {}) ? (filteredCards[currentCardIndex] as { url?: string }).url : undefined}
          />
        </div>
      )}

      <Loader visible={loading} />
    </div>
  );
};
