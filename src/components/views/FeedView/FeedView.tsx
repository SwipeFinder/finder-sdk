import React, { useEffect, useMemo, useState } from 'react';
import { InteractiveFeed } from '../../../containers/InteractiveFeed/InteractiveFeed';
import { Summary } from '../../Summary/Summary';
import { useData } from '../../../contexts/DataContext';
import { useAppState } from '../../../contexts/AppStateContext';
import { FinderUIConfig } from '../../../types/FeedUIConfig';
import { Card } from '../../../types/card';
import { FeedSwipeController } from '../../../types/swipe';

export interface FeedViewProps {
  /** Whether the summary screen is shown once every card is swiped */
  summaryEnabled: boolean;
  /** Resolved finder UI configuration */
  finderUiConfig: FinderUIConfig;
  /** Callback when a card in the summary is clicked */
  onSummaryCardClick?: (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => void;
  /** Callback for the share button in the summary */
  onSummaryShareClick?: (rightCardIds: string[], upCardIds: string[]) => void;
  /** Callback when all cards are swiped (before showing the summary) */
  onAllCardsSwiped?: () => void;
  /** Callback when the category filter selection changes */
  onFilterChange?: (selectedCategoryIds: string[], prompt?: string) => void;
  /** Callback when the URL button on a card is clicked; opens the card detail view */
  onUrlButtonClick?: (card: Card) => void;
  /** Receives an imperative handle to swipe the active card from outside the feed */
  swipeControllerRef?: React.MutableRefObject<FeedSwipeController | null>;
  /** Card covered by its detail view (hidden in the stack while it is the active card) */
  coveredCard?: Card | null;
}

/**
 * FeedView - The primary "Feed" view: the swipeable card stack.
 *
 * Renders {@link InteractiveFeed} while the user is swiping and switches to the
 * {@link Summary} once every card has been swiped (when enabled). This owns the
 * feed/summary lifecycle so the surrounding router only has to mount the view.
 */
export const FeedView: React.FC<FeedViewProps> = ({
  summaryEnabled,
  finderUiConfig,
  onSummaryCardClick,
  onSummaryShareClick,
  onAllCardsSwiped,
  onFilterChange,
  onUrlButtonClick,
  swipeControllerRef,
  coveredCard,
}) => {
  const { cards, categories } = useData();
  const { noMoreCards, getCardsByDirection, swipeHistory } = useAppState();
  const [showSummary, setShowSummary] = useState(false);

  const handleAllCardsSwiped = () => {
    onAllCardsSwiped?.();
    if (summaryEnabled) {
      setShowSummary(true);
    }
  };

  useEffect(() => {
    setShowSummary(Boolean(noMoreCards) && summaryEnabled);
  }, [noMoreCards, summaryEnabled]);

  const cardsByDirection = useMemo(
    () => ({
      right: getCardsByDirection('right'),
      left: getCardsByDirection('left'),
      up: getCardsByDirection('up'),
      down: getCardsByDirection('down'),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getCardsByDirection, swipeHistory]
  );

  if (showSummary && summaryEnabled) {
    return (
      <Summary
        cardsByDirection={cardsByDirection}
        navigationUIConfig={finderUiConfig.navigation}
        summaryUIConfig={finderUiConfig.summary}
        onCardClick={onSummaryCardClick}
        onShareClick={onSummaryShareClick}
        visible={true}
      />
    );
  }

  return (
    <InteractiveFeed
      cards={cards}
      finderUiConfig={finderUiConfig}
      categories={categories}
      historyUIConfig={finderUiConfig.history}
      filtersUIConfig={finderUiConfig.filters}
      volumeControlUIConfig={finderUiConfig.volumeControl}
      cardsCounterUIConfig={finderUiConfig.cardsCounter}
      navigationUIConfig={finderUiConfig.navigation}
      summaryUIConfig={finderUiConfig.summary}
      logoUIConfig={finderUiConfig.logo}
      onAllCardsSwiped={handleAllCardsSwiped}
      onFilterChange={onFilterChange}
      onUrlButtonClick={onUrlButtonClick}
      swipeControllerRef={swipeControllerRef}
      coveredCard={coveredCard}
    />
  );
};
