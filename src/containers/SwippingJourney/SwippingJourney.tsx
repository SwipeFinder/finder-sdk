import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { InteractiveFeed, InteractiveFeedProps } from '../InteractiveFeed/InteractiveFeed';
import { Summary } from '../../components/Summary/Summary';
import { useAppState } from '../../contexts/AppStateContext';
import { Card, Category, Creation, SwipeDirection } from '../../lib/types';
import './SwippingJourney.css';

export interface SwippingJourneyProps extends Omit<InteractiveFeedProps, 'onAllCardsSwiped'> {
  /** Whether summary is enabled */
  summaryEnabled?: boolean;
  /** Summary layout type */
  summaryEndCardType?: 'list' | 'grid';
  /** Summary explanation texts per direction */
  summaryExplanationTexts?: {
    right?: string;
    left?: string;
    up?: string;
    down?: string;
  };
  /** Summary tabs background color */
  summaryTabsBackgroundColor?: string;
  /** Summary tabs border color */
  summaryTabsBorderColor?: string;
  /** Summary card item background color */
  summaryCardItemBackgroundColor?: string;
  /** Summary card item text color */
  summaryCardItemTextColor?: string;
  /** Summary content background color */
  summaryContentBackgroundColor?: string;
  /** Whether to show explanation text in summary */
  summaryExplanationVisible?: boolean;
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
  summaryEndCardType,
  summaryExplanationTexts,
  summaryTabsBackgroundColor,
  summaryTabsBorderColor,
  summaryCardItemBackgroundColor,
  summaryCardItemTextColor,
  summaryContentBackgroundColor,
  summaryExplanationVisible,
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

  // Get swipe options from creation
  const swipeOptions = useMemo(() => {
    if (!creation?.swipeOptions) {
      return {
        right: { enabled: true, label: 'Like', gesture: true },
        left: { enabled: true, label: 'Dislike', gesture: true },
        up: { enabled: true, label: 'Maybe', gesture: true },
        down: { enabled: true, label: 'Seen', gesture: true },
      };
    }

    return {
      right: {
        enabled: creation.swipeOptions.right?.enabled ?? true,
        label: creation.swipeOptions.right?.label || 'Like',
        gesture: creation.swipeOptions.right?.gesture ?? true,
      },
      left: {
        enabled: creation.swipeOptions.left?.enabled ?? true,
        label: creation.swipeOptions.left?.label || 'Dislike',
        gesture: creation.swipeOptions.left?.gesture ?? true,
      },
      up: {
        enabled: creation.swipeOptions.up?.enabled ?? true,
        label: creation.swipeOptions.up?.label || 'Maybe',
        gesture: creation.swipeOptions.up?.gesture ?? true,
      },
      down: {
        enabled: creation.swipeOptions.down?.enabled ?? true,
        label: creation.swipeOptions.down?.label || 'Seen',
        gesture: creation.swipeOptions.down?.gesture ?? true,
      },
    };
  }, [creation]);

  // Get summary configuration from creation if not provided
  const effectiveEndCardType = useMemo(() => {
    const type = summaryEndCardType ?? creation?.endCardType ?? 'list';
    // Ensure it's either 'list' or 'grid'
    return type === 'grid' ? 'grid' : 'list';
  }, [summaryEndCardType, creation]);

  const effectiveExplanationTexts = useMemo(() => {
    if (summaryExplanationTexts) {
      return summaryExplanationTexts;
    }

    const texts: {
      right?: string;
      left?: string;
      up?: string;
      down?: string;
    } = {};

    if (creation?.summaryTabOptionRightExplainationText) {
      texts.right = creation.summaryTabOptionRightExplainationText;
    }
    if (creation?.summaryTabOptionLeftExplainationText) {
      texts.left = creation.summaryTabOptionLeftExplainationText;
    }
    if (creation?.summaryTabOptionUpExplainationText) {
      texts.up = creation.summaryTabOptionUpExplainationText;
    }
    if (creation?.summaryTabOptionDownExplainationText) {
      texts.down = creation.summaryTabOptionDownExplainationText;
    }

    return texts;
  }, [summaryExplanationTexts, creation]);

  const effectiveTabsBackgroundColor = useMemo(() => {
    return summaryTabsBackgroundColor ?? creation?.summaryTabsBackgroundColor ?? '#f5f5f5';
  }, [summaryTabsBackgroundColor, creation]);

  const effectiveTabsBorderColor = useMemo(() => {
    return summaryTabsBorderColor ?? creation?.summaryTabsBorderColor ?? '#e0e0e0';
  }, [summaryTabsBorderColor, creation]);

  const effectiveCardItemBackgroundColor = useMemo(() => {
    return summaryCardItemBackgroundColor ?? creation?.summaryCardItemBackgroundColor ?? '#F2F2F2';
  }, [summaryCardItemBackgroundColor, creation]);

  const effectiveCardItemTextColor = useMemo(() => {
    return summaryCardItemTextColor ?? creation?.summaryCardItemTextColor ?? '#181818';
  }, [summaryCardItemTextColor, creation]);

  const effectiveContentBackgroundColor = useMemo(() => {
    return summaryContentBackgroundColor ?? creation?.summaryContentBackgroundColor ?? '#ffffff';
  }, [summaryContentBackgroundColor, creation]);

  const effectiveExplanationVisible = useMemo(() => {
    return summaryExplanationVisible ?? creation?.summaryTabExplainationVisible ?? false;
  }, [summaryExplanationVisible, creation]);

  // Show summary if enabled and all cards are swiped
  if (showSummary && summaryEnabled) {
    return (
      <div className={`swipping-journey ${className}`.trim()}>
        <Summary
          cardsByDirection={cardsByDirection}
          swipeOptions={swipeOptions}
          endCardType={effectiveEndCardType}
          explanationTexts={effectiveExplanationTexts}
          tabsBackgroundColor={effectiveTabsBackgroundColor}
          tabsBorderColor={effectiveTabsBorderColor}
          cardItemBackgroundColor={effectiveCardItemBackgroundColor}
          cardItemTextColor={effectiveCardItemTextColor}
          contentBackgroundColor={effectiveContentBackgroundColor}
          explanationVisible={effectiveExplanationVisible}
          onCardClick={onSummaryCardClick}
          onShareClick={onSummaryShareClick}
          visible={true}
        />
      </div>
    );
  }

  console.log('restProps', restProps);
  // Show interactive feed while swiping
  return (
    <div className={`swipping-journey ${className}`.trim()}>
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
