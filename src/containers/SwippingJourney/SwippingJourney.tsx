import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { InteractiveFeed, InteractiveFeedProps } from '../InteractiveFeed/InteractiveFeed';
import { Summary } from '../../components/Summary/Summary';
import { useAppState } from '../../contexts/AppStateContext';
import { FinderUIConfig, NavigationUIConfig, SummaryUIConfig } from '../../types/FeedUIConfig';
import styles from './SwippingJourney.module.css';
import { useData } from '../../contexts/DataContext';

export interface SwippingJourneyProps{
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
  /** Additional CSS class name */
  className?: string;
}

/**
 * SwippingJourney - Container that combines InteractiveFeed and Summary
 * Shows InteractiveFeed while swiping, and Summary after all cards are swiped
 */
export const SwippingJourney: React.FC<SwippingJourneyProps> = ({
  summaryEnabled = true,
  finderUiConfig,
  onSummaryCardClick,
  onSummaryShareClick,
  onAllCardsSwiped,
}) => {
  const { cards, finder, categories } = useData();
  const { noMoreCards, getCardsByDirection, swipeHistory } = useAppState();
  const [showSummary, setShowSummary] = useState(false);


  const finderOverrride = finderUiConfig ?? finder;

  // Handle when all cards are swiped
  const handleAllCardsSwiped = useCallback(() => {
    if (onAllCardsSwiped) {
      onAllCardsSwiped();
    }
    if (summaryEnabled) {
      setShowSummary(true);
    }
  }, [onAllCardsSwiped, summaryEnabled]);

  // Update showSummary when noMoreCards changes
  useEffect(() => {
    if (noMoreCards && summaryEnabled) {
      setShowSummary(true);
    } else {
      setShowSummary(false);
    }
  }, [noMoreCards, summaryEnabled]);

  // Get cards grouped by direction from swipe history
  const cardsByDirection = useMemo(() => {
    return {
      right: getCardsByDirection('right'),
      left: getCardsByDirection('left'),
      up: getCardsByDirection('up'),
      down: getCardsByDirection('down'),
    };
  }, [getCardsByDirection, swipeHistory]);


  if (!finderOverrride) {
    return null;
  }

  // Show summary if enabled and all cards are swiped
  if (showSummary && summaryEnabled) {
    return (
      <div className={styles.swippingJourney}>
        <Summary
          cardsByDirection={cardsByDirection}
          navigationUIConfig={finderOverrride.navigation}
          summaryUIConfig={finderOverrride.summary}
          onCardClick={onSummaryCardClick}
          onShareClick={onSummaryShareClick}
          visible={true}
        />
      </div>
    );
  }
  // Show interactive feed while swiping
  return (
    <div className={styles.swippingJourney}>
      <InteractiveFeed
        cards={cards}
        finderUiConfig={finderOverrride}
        categories={categories}
        historyUIConfig={finderOverrride.history}
        filtersUIConfig={finderOverrride.filters}
        volumeControlUIConfig={finderOverrride.volumeControl}
        cardsCounterUIConfig={finderOverrride.cardsCounter}
        navigationUIConfig={finderOverrride.navigation}
        summaryUIConfig={finderOverrride.summary}
        logoUIConfig={finderOverrride.logo}
        onAllCardsSwiped={handleAllCardsSwiped}
      />
    </div>
  );
};
