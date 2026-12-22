import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { SwipeableFeed, SwipeableFeedProps } from '../../components/SwipeableFeed/SwipeableFeed';
import { VolumeControl } from '../../components/VolumeControl/VolumeControl';
import { HistoryButton } from '../../components/HistoryButton/HistoryButton';
import { HistoryDrawer } from '../../components/HistoryDrawer/HistoryDrawer';
import { FiltersDrawer } from '../../components/FiltersDrawer/FiltersDrawer';
import { CardCategories } from '../../components/CardCategories/CardCategories';
import { CardsCounter } from '../../components/CardsCounter/CardsCounter';
import { Logo } from '../../components/Logo/Logo';
import { Positioned } from '../../components/Positioned/Positioned';
import { addSavedCard } from '../../services/savedCardsStore';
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
import { useDeckRefill } from '../../hooks/useDeckRefill';
import { useAdaptiveRecommendations } from '../../hooks/useAdaptiveRecommendations';
import { buildInteractions } from '../../utils/recommendations';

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
  | 'sendAdImpressionEvent'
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
  /** Callback when the URL button is clicked; opens the card detail view */
  onUrlButtonClick?: (card: Card) => void;
  /** Additional CSS class name */
  className?: string;
}

/**
 * InteractiveFeed - Wrapper container that combines SwipeableFeed, VolumeControl, HistoryButton and the filters drawer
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
  onUrlButtonClick,
  swipeControllerRef,
  coveredCard,
  id
}) => {
  const { 
    currentCardIndex, 
    setCurrentCardIndex, 
    swipeHistory, 
    clickedCardIds,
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
    sendAdImpressionEvent,
    startCardImpression,
  } = useMonitoring();

  const { tutorialVisible, hideTutorial, isFiltersDrawerOpen, closeFiltersDrawer } = useUI();

  const { finderId, loading, loadCardsByCategories, hasPresetCategories, feedInfo } = useData();

  // The drawer is opened from the filter icon next to the current card's category pills (CardCategories)
  const showFilters = filtersUIConfig.enabled && !hasPresetCategories;

  useEffect(() => {
    if (logoUIConfig?.url && logoUIConfig.autoHideTimeout > 0) {
      showLogo(logoUIConfig.autoHideTimeout);
    }
  }, [logoUIConfig, showLogo]);

  // Update cards in context when initial cards change
  useEffect(() => {
    setCards(initialCards);
  }, [initialCards, setCards]);

  // Recommendation engine: re-rank the upcoming cards as the visitor swipes.
  // Keep the visible stack (plus the card behind it, which may be preloading) unchanged.
  useAdaptiveRecommendations(maxVisibleCards + 1);

  // Fetch the next cards before the visitor reaches the end of the batch.
  const { hasMore: moreCardsComing } = useDeckRefill();
  // With more to come, count every card of the Finder, not just the ones fetched so far.
  const counterTotal = useMemo(() => {
    if (!moreCardsComing || feedInfo.totalCards === null) return filteredCards.length;
    const adSlots = filteredCards.filter(isAdCard).length;
    return Math.max(filteredCards.length, feedInfo.totalCards + adSlots);
  }, [moreCardsComing, feedInfo.totalCards, filteredCards]);

  // State for history drawer
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);

  // Persist right-swiped ("yes") cards and forward the original callback
  const handleCardSwiped = useCallback((card: Card, direction: 'left' | 'right' | 'up' | 'down') => {
    if (direction === 'right' && !isAdCard(card)) {
      addSavedCard(card, finderId ?? undefined);
    }
    onCardSwiped?.(card, direction);
  }, [finderId, onCardSwiped]);

  // Handle filter changes — fetch filtered cards from API
  const handleFilterChange = useCallback(async (selectedCategoryIds: string[]) => {
    setSelectedCategories(selectedCategoryIds);
    await loadCardsByCategories(selectedCategoryIds, undefined, buildInteractions(swipeHistory, clickedCardIds));
    onFilterChange?.(selectedCategoryIds);
  }, [setSelectedCategories, loadCardsByCategories, onFilterChange, swipeHistory, clickedCardIds]);

  // Show history button after first swipe (when currentCardIndex > 0)
  const shouldShowHistoryButton = useMemo(() => {
    return currentCardIndex > 0;
  }, [currentCardIndex]);

  // Hide volume control (and other ad-specific UI) as soon as the swipe is committed.
  // When isAnimating is true the previous card is flying out — the next card is already
  // the effective active card, so we look one index ahead. (isAnimating is set the moment the
  // swipe is decided, while currentCardIndex only advances after the fly-out animation and,
  // possibly, after waiting up to 2s for the next card to become ready.)
  const effectiveCard: Card | undefined = filteredCards[isAnimating ? currentCardIndex + 1 : currentCardIndex];
  const isCurrentCardAd = effectiveCard ? isAdCard(effectiveCard) : false;

  // The URL button follows the effective card too, so it disappears as soon as the user
  // decides to move on to an ad card (ad cards have no URL), instead of after the animation.
  const urlButtonUrl = effectiveCard && 'url' in effectiveCard ? (effectiveCard as { url?: string }).url : undefined;

  const currentCardCategoryIds = useMemo(() => {
    const currentCard = filteredCards[currentCardIndex];
    return currentCard && 'categoryIds' in currentCard ? currentCard.categoryIds ?? [] : [];
  }, [filteredCards, currentCardIndex]);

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

  return (
    <div className={styles.interactiveFeed}>
      <div className={styles.feedArea}>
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
          sendAdImpressionEvent={sendAdImpressionEvent}
          startCardImpression={startCardImpression}
          onAllCardsSwiped={onAllCardsSwiped}
          onCardSwiped={handleCardSwiped}
          swipeControllerRef={swipeControllerRef}
          coveredCard={coveredCard}
          id={id}
        />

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

        {cardsCounterUIConfig.enabled && (
          <Positioned
            x={`${cardsCounterUIConfig.positionLeft}%`}
            y={`${100 - cardsCounterUIConfig.positionBottom}%`}
            zIndex={100}
          >
            <CardsCounter
              cardsCounterUIConfig={cardsCounterUIConfig}
              currentCardIndex={currentCardIndex}
              totalCards={counterTotal}
            />
          </Positioned>
        )}

        {/* Category pills + filter button of the current card – a fixed overlay (like the URL button), not part of the card */}
        {!isCurrentCardAd && currentCardCategoryIds.length > 0 && (
          <CardCategories
            categoryIds={currentCardCategoryIds}
            categories={categories}
            filtersUIConfig={filtersUIConfig}
          />
        )}

        {/* Clipped to feedArea so the scoped drawer sits above the bottom nav, also while closed */}
        {showFilters && (
          <div className={styles.filtersLayer}>
            <FiltersDrawer
              isOpen={isFiltersDrawerOpen}
              onClose={closeFiltersDrawer}
              filtersUIConfig={filtersUIConfig}
              categories={categories}
              selectedCategories={selectedCategories}
              onFilterChange={handleFilterChange}
              scoped={true}
            />
          </div>
        )}
      </div>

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

      {logoUIConfig.enabled && (
        <Positioned
          x={`${logoUIConfig.positionX}%`}
          y={`${logoUIConfig.positionY}%`}
          centered
          zIndex={100}
        >
          <Logo
            logoUIConfig={logoUIConfig}
            visible={logoVisible && !isCurrentCardAd}
          />
        </Positioned>
      )}

      {finderUiConfig.urlButton && (
        <div
          style={{
            position: 'absolute',
            bottom: `calc(var(--sf-nav-height, 64px) + ${finderUiConfig.urlButton.positionBottom}px)`,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
          }}
        >
          <UrlButton
            config={finderUiConfig.urlButton}
            url={urlButtonUrl}
            onClick={
              onUrlButtonClick && effectiveCard
                ? () => onUrlButtonClick(effectiveCard)
                : undefined
            }
          />
        </div>
      )}

      <Loader visible={loading} />
    </div>
  );
};
