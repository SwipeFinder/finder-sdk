import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { InteractiveFeed, InteractiveFeedProps } from '../InteractiveFeed/InteractiveFeed';
import { Summary } from '../../components/Summary/Summary';
import { useAppState } from '../../contexts/AppStateContext';
import { NavigationUIConfig, SummaryUIConfig } from '../../types/FeedUIConfig';
import styles from './SwippingJourney.module.css';

export interface SwippingJourneyProps extends Omit<InteractiveFeedProps, 'onAllCardsSwiped'> {
  /** Whether summary is enabled */
  summaryEnabled?: boolean;
  /** Navigation UI configuration */
  navigationUIConfig: NavigationUIConfig;
  /** Summary UI configuration */
  summaryUIConfig: SummaryUIConfig;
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
  cards,
  categories,
  creation,
  summaryEnabled = true,
  navigationUIConfig,
  summaryUIConfig,
  onSummaryCardClick,
  onSummaryShareClick,
  onAllCardsSwiped,
  onCardSwiped,
  className = '',
  ...restProps
}) => {
  const { noMoreCards, getCardsByDirection, swipeHistory } = useAppState();
  const [showSummary, setShowSummary] = useState(false);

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

  // Show summary if enabled and all cards are swiped
  if (showSummary && summaryEnabled) {
    return (
      <div className={styles.swippingJourney}>
        <Summary
          cardsByDirection={cardsByDirection}
          navigationUIConfig={navigationUIConfig}
          summaryUIConfig={summaryUIConfig}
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
        categories={categories}
        creation={creation}
        onAllCardsSwiped={handleAllCardsSwiped}
        onCardSwiped={onCardSwiped}
        {...restProps}
      />
    </div>
  );
};
