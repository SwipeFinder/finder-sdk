import React, { useCallback, useState } from 'react';
import classNames from 'classnames';
import { BottomNav } from '../../components/BottomNav/BottomNav';
import { FeedView } from '../../components/views/FeedView/FeedView';
import { MapView } from '../../components/views/MapView/MapView';
import { SearchView } from '../../components/views/SearchView/SearchView';
import { SavedView } from '../../components/views/SavedView/SavedView';
import { ViewKey, DEFAULT_VIEW } from '../../components/views/viewRegistry';
import { useSavedCards } from '../../services/savedCardsStore';
import { Card } from '../../types/card';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import { useData } from '../../contexts/DataContext';
import styles from './SwippingJourney.module.css';

export interface SwippingJourneyProps {
  /** Whether summary is enabled */
  summaryEnabled?: boolean;
  /** Finder UI configuration */
  finderUiConfig?: FinderUIConfig;
  /** Callback when a card in summary is clicked */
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
  const { finder, loadCardsByCategories, finderId, loading } = useData();

  const finderOverride = finderUiConfig ?? finder;

  const [activeView, setActiveView] = useState<ViewKey>(DEFAULT_VIEW);

  const { savedCards, remove: removeSavedCard, clear: clearSavedCards } = useSavedCards(
    finderId ?? undefined
  );

  const handleNavSelect = useCallback((key: ViewKey) => {
    setActiveView(key);
  }, []);

  // Run a free-text search, then return to the Feed to show the results
  const handleSearch = useCallback(
    async (prompt: string) => {
      await loadCardsByCategories([], prompt);
      onFilterChange?.([], prompt);
      setActiveView('feed');
    },
    [loadCardsByCategories, onFilterChange]
  );

  // Open a saved card's destination URL when clicked
  const handleSavedCardClick = useCallback((card: Card) => {
    const url = 'url' in card ? card.url : undefined;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }, []);

  if (!finderOverride) {
    return null;
  }

  const viewClass = (key: ViewKey) =>
    classNames(styles.view, { [styles.viewHidden]: activeView !== key });

  return (
    <div className={styles.swippingJourney}>
      <div className={styles.viewport}>
        <div className={viewClass('feed')}>
          <FeedView
            summaryEnabled={summaryEnabled}
            finderUiConfig={finderOverride}
            onSummaryCardClick={onSummaryCardClick}
            onSummaryShareClick={onSummaryShareClick}
            onAllCardsSwiped={onAllCardsSwiped}
          />
        </div>

        <div className={viewClass('map')}>
          <MapView active={activeView === 'map'} />
        </div>

        <div className={viewClass('search')}>
          <SearchView onSearch={handleSearch} loading={loading} />
        </div>

        <div className={viewClass('saved')}>
          <SavedView
            cards={savedCards}
            onRemove={removeSavedCard}
            onClear={clearSavedCards}
            onCardClick={handleSavedCardClick}
          />
        </div>
      </div>

      <BottomNav active={activeView} onSelect={handleNavSelect} savedCount={savedCards.length} />
    </div>
  );
};
