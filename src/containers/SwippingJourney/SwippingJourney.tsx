import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { BottomNav } from '../../components/BottomNav/BottomNav';
import { FeedView } from '../../components/views/FeedView/FeedView';
import { MapView } from '../../components/views/MapView/MapView';
import { SearchView } from '../../components/views/SearchView/SearchView';
import { SavedView } from '../../components/views/SavedView/SavedView';
import { CardDetailView } from '../../components/views/CardDetailView/CardDetailView';
import { DetailSwipeHandlers } from '../../components/views/CardDetailView/useDetailSwipe';
import { ViewKey, DEFAULT_VIEW } from '../../components/views/viewRegistry';
import { useSavedCards } from '../../services/savedCardsStore';
import { clearResumeState, consumeResumeState, saveResumeState } from '../../services/resumeStore';
import { Card } from '../../types/card';
import { Location } from '../../types/location';
import { FeedSwipeController } from '../../types/swipe';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import { useData } from '../../contexts/DataContext';
import { useAppState } from '../../contexts/AppStateContext';
import { useMonitoring } from '../../contexts/MonitoringContext';
import { GOOGLE_MAPS_API_KEY } from '../../components/views/mapConfig';
import { collectFontFamilies, fontFamilyStyle, fontWeightProps, loadFont, textTransformStyle } from '../../utils/fonts';
import styles from './SwippingJourney.module.css';

export interface SwippingJourneyProps {
  /** Whether summary is enabled */
  summaryEnabled?: boolean;
  /** Finder UI configuration */
  finderUiConfig?: FinderUIConfig;
  /**
   * Callback when a card in summary is clicked. When omitted, the card's URL
   * (or its `window.clickTag{position}` override) is opened in a new tab.
   */
  onSummaryCardClick?: (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => void;
  /** Callback for share button in summary */
  onSummaryShareClick?: (rightCardIds: string[], upCardIds: string[]) => void;
  /** Callback when all cards are swiped (before showing summary) */
  onAllCardsSwiped?: () => void;
  /** Callback when filter selection changes */
  onFilterChange?: (selectedCategoryIds: string[], prompt?: string) => void;
  /** Additional CSS class name */
  className?: string;
}

/**
 * SwippingJourney - Top-level view router.
 *
 * Hosts the four dedicated views (Feed / Map / Search / Saved) and a persistent
 * bottom navigation bar that switches between them. Exactly one view is visible
 * at a time; all views stay mounted so their state (e.g. swipe progress, search
 * text) is preserved when switching. New views can be added by extending the
 * view registry and rendering them here.
 */
export const SwippingJourney: React.FC<SwippingJourneyProps> = ({
  summaryEnabled = true,
  finderUiConfig,
  onSummaryCardClick,
  onSummaryShareClick,
  onAllCardsSwiped,
  onFilterChange,
}) => {
  const { finder, finderId, cards, locations } = useData();
  const { sendClickEvent } = useMonitoring();
  const { markCardClicked } = useAppState();

  const finderOverride = finderUiConfig ?? finder;
  const showMapTab = (finderOverride?.map?.enabled ?? true) && !!GOOGLE_MAPS_API_KEY;

  const showBottomNav = finderOverride?.bottomNav?.enabled ?? true;

  // Load web fonts (e.g. Google Fonts) referenced by the configuration
  const fontFamiliesKey = collectFontFamilies(finderOverride).join('|');
  useEffect(() => {
    if (fontFamiliesKey) fontFamiliesKey.split('|').forEach(loadFont);
  }, [fontFamiliesKey]);

  const [activeView, setActiveView] = useState<ViewKey>(DEFAULT_VIEW);
  /** The view to return to when backing out of Search (the view active just before it) */
  const [previousView, setPreviousView] = useState<ViewKey>(DEFAULT_VIEW);
  /** The card (and its location, if any) whose detail view is open, or null when closed */
  const [detail, setDetail] = useState<{ card: Card; location: Location | null } | null>(null);
  /** Lets the detail view swipe the feed's active card on its behalf */
  const feedSwipeRef = useRef<FeedSwipeController | null>(null);

  const { savedCards, remove: removeSavedCard, clear: clearSavedCards, add: addSavedCard } = useSavedCards(
    finderId ?? undefined
  );

  const handleNavSelect = useCallback((key: ViewKey) => {
    setActiveView((current) => {
      if (current !== key) setPreviousView(current);
      return key;
    });
  }, []);

  // If the Map tab gets disabled while it's the active view, fall back to Feed
  useEffect(() => {
    if (!showMapTab) {
      setActiveView((current) => (current === 'map' ? DEFAULT_VIEW : current));
    }
  }, [showMapTab]);

  // Report search terms entered in the Search view to the host app
  const handleSearchFilterChange = useCallback(
    (prompt: string) => {
      onFilterChange?.([], prompt);
    },
    [onFilterChange]
  );

  // Return to whichever view was active before Search was opened
  const handleSearchBack = useCallback(() => {
    setActiveView(previousView === 'search' ? DEFAULT_VIEW : previousView);
  }, [previousView]);

  const openDetail = useCallback((card: Card, location: Location | null) => {
    if (card.id) markCardClicked(String(card.id));
    setDetail({ card, location });
  }, [markCardClicked]);

  // Open the card detail view for a saved card when clicked
  const handleSavedCardClick = useCallback(
    (card: Card) => {
      openDetail(card, locations.find((loc) => loc.cardId === card.id) ?? null);
    },
    [locations, openDetail]
  );

  // Open the card detail view for a location selected on the map
  const handleMapCardSelect = useCallback(
    (location: Location) => {
      const card = cards.find((c) => c.type !== 'ad' && c.id === location.cardId);
      if (card) openDetail(card, location);
    },
    [cards, openDetail]
  );

  // Open the card detail view from the feed's URL button
  const handleUrlButtonClick = useCallback(
    (card: Card) => {
      openDetail(card, locations.find((loc) => loc.cardId === card.id) ?? null);
    },
    [locations, openDetail]
  );

  // Track the click and open the card's URL from the summary, unless the host app handles it
  const handleSummaryCardClick = useCallback(
    (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      if (cardId) {
        sendClickEvent(cardId);
        markCardClicked(cardId);
      }

      if (onSummaryCardClick) {
        onSummaryCardClick(cardId, cardUrl, cardPosition);
        return;
      }

      const clickTag = cardPosition
        ? (window as unknown as Record<string, unknown>)[`clickTag${cardPosition}`]
        : undefined;
      const url = typeof clickTag === 'string' && clickTag ? clickTag : cardUrl;
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [onSummaryCardClick, sendClickEvent, markCardClicked]
  );

  // Open the card detail view for a card selected in Search's results list
  const handleSearchCardClick = useCallback(
    (card: Card, location: Location | null) => {
      openDetail(card, location);
    },
    [openDetail]
  );

  const handleCloseDetail = useCallback(() => {
    setDetail(null);
    clearResumeState(finderId);
  }, [finderId]);

  /**
   * Persist the open detail view before the tab navigates to the external
   * article, so the back button brings the user straight back to it.
   */
  const handleReadOriginal = useCallback(
    (url: string) => {
      if (!detail) return;
      saveResumeState({
        finderId,
        card: detail.card,
        location: detail.location,
        view: activeView,
        url,
      });
    },
    [detail, finderId, activeView]
  );

  /**
   * Restore the detail view the user left via "Read original". Runs once per
   * mount and consumes the stored state so it is never restored twice. When the
   * page comes back from the bfcache the widget still holds its state, so the
   * pending entry is simply dropped.
   */
  useEffect(() => {
    const pending = consumeResumeState(finderId);
    if (pending?.card) {
      if (pending.view) setActiveView(pending.view);
      setDetail({ card: pending.card, location: pending.location ?? null });
    }

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) clearResumeState(finderId);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finderId]);

  /**
   * A detail view opened over the Feed belongs to the active card, so it can be
   * swiped exactly like that card; the next card then shows in its normal view.
   */
  const isFeedDetail = !!detail && activeView === 'feed';
  const detailCard = detail?.card;
  const detailSwipeHandlers = useMemo<DetailSwipeHandlers | undefined>(() => {
    if (!isFeedDetail || !detailCard) return undefined;
    return {
      canSwipe: (direction) => feedSwipeRef.current?.canSwipe(detailCard, direction) ?? false,
      getLabel: (direction) => feedSwipeRef.current?.getLabel(direction) ?? '',
      onSwipe: (direction) => feedSwipeRef.current?.swipe(detailCard, direction) ?? false,
      onSwipeComplete: handleCloseDetail,
    };
  }, [isFeedDetail, detailCard, handleCloseDetail]);

  // Save the currently open detail card to the saved cards list
  const handleSaveDetailCard = useCallback(() => {
    if (detail) addSavedCard(detail.card);
  }, [detail, addSavedCard]);

  const isDetailCardSaved = detail
    ? savedCards.some((c) => c.id === detail.card.id)
    : false;

  if (!finderOverride) {
    return null;
  }

  const viewClass = (key: ViewKey) =>
    classNames(styles.view, { [styles.viewHidden]: activeView !== key });

  return (
    <div
      className={classNames(styles.swippingJourney, { [styles.noNav]: !showBottomNav })}
      style={{ ...fontFamilyStyle(finderOverride.fontFamily), ...textTransformStyle(finderOverride.textTransform) }}
      {...fontWeightProps(finderOverride.fontWeight)}
    >
      <div className={styles.viewport}>
        <div className={viewClass('feed')}>
          <FeedView
            summaryEnabled={summaryEnabled}
            finderUiConfig={finderOverride}
            onSummaryCardClick={handleSummaryCardClick}
            onSummaryShareClick={onSummaryShareClick}
            onAllCardsSwiped={onAllCardsSwiped}
            onFilterChange={onFilterChange}
            onUrlButtonClick={handleUrlButtonClick}
            swipeControllerRef={feedSwipeRef}
            coveredCard={isFeedDetail ? detailCard : null}
          />
        </div>

        <div className={viewClass('map')}>
          {showMapTab && (
            <MapView active={activeView === 'map'} onCardSelect={handleMapCardSelect} />
          )}
        </div>

        <div className={viewClass('search')}>
          <SearchView
            active={activeView === 'search'}
            onBack={handleSearchBack}
            onCardClick={handleSearchCardClick}
            onFilterChange={handleSearchFilterChange}
          />
        </div>

        <div className={viewClass('saved')}>
          <SavedView
            cards={savedCards}
            locations={locations}
            onRemove={removeSavedCard}
            onClear={clearSavedCards}
            onCardClick={handleSavedCardClick}
          />
        </div>
      </div>

      {detail && (
        <CardDetailView
          card={detail.card}
          location={detail.location}
          onBack={handleCloseDetail}
          onSave={handleSaveDetailCard}
          isSaved={isDetailCardSaved}
          showMap={showMapTab}
          onReadOriginal={handleReadOriginal}
          swipeHandlers={detailSwipeHandlers}
        />
      )}

      {showBottomNav && (
        <BottomNav
          active={activeView}
          onSelect={handleNavSelect}
          savedCount={savedCards.length}
          showMapTab={showMapTab}
        />
      )}
    </div>
  );
};
