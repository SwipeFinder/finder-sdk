import React, { useMemo } from 'react';
import { Drawer } from '../Drawer/Drawer';
import { Summary } from '../Summary/Summary';
import { SwipeHistoryEntry, SwipeDirection, SwipeOptionConfig } from '../../types/swipe';
import styles from './HistoryDrawer.module.css';

export interface HistoryDrawerProps {
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Callback when drawer should be closed */
  onClose: () => void;
  /** Swipe history entries to display */
  swipeHistory: SwipeHistoryEntry[];
  /** Function to get cards by direction */
  getCardsByDirection: (direction: SwipeDirection) => any[];
  /** Swipe options configuration (for labels) */
  swipeOptions?: {
    right: SwipeOptionConfig;
    left: SwipeOptionConfig;
    up: SwipeOptionConfig;
    down: SwipeOptionConfig;
  };
  /** Drawer height */
  height?: string;
  /** Drawer max height */
  maxHeight?: string;
  /** Close button text */
  closeButtonText?: string;
  /** Callback when a card is clicked */
  onCardClick?: (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => void;
  /** Summary layout type */
  summaryEndCardType?: 'list' | 'grid';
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
  /** Additional CSS class name */
  className?: string;
  /** Whether drawer should be scoped to parent container */
  scoped?: boolean;
}

/**
 * HistoryDrawer - Dumb component that displays swipe history in a drawer
 * Uses Summary component to display cards divided by reaction types
 */
export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  swipeHistory,
  getCardsByDirection,
  swipeOptions,
  height = '70%',
  maxHeight = '90%',
  closeButtonText = 'Close',
  onCardClick,
  summaryEndCardType = 'list',
  summaryTabsBackgroundColor,
  summaryTabsBorderColor,
  summaryCardItemBackgroundColor,
  summaryCardItemTextColor,
  summaryContentBackgroundColor,
  summaryExplanationVisible = false,
  className = '',
  scoped = false,
}) => {
  // Get cards grouped by direction
  const cardsByDirection = useMemo(() => {
    return {
      right: getCardsByDirection('right'),
      left: getCardsByDirection('left'),
      up: getCardsByDirection('up'),
      down: getCardsByDirection('down'),
    };
  }, [getCardsByDirection, swipeHistory]);

  // Get swipe options from props or use defaults
  const effectiveSwipeOptions = useMemo(() => {
    if (swipeOptions) {
      return {
        right: {
          enabled: swipeOptions.right?.enabled ?? true,
          label: swipeOptions.right?.label || 'Like',
          gesture: swipeOptions.right?.gesture ?? true,
        },
        left: {
          enabled: swipeOptions.left?.enabled ?? true,
          label: swipeOptions.left?.label || 'Dislike',
          gesture: swipeOptions.left?.gesture ?? true,
        },
        up: {
          enabled: swipeOptions.up?.enabled ?? true,
          label: swipeOptions.up?.label || 'Maybe',
          gesture: swipeOptions.up?.gesture ?? true,
        },
        down: {
          enabled: swipeOptions.down?.enabled ?? true,
          label: swipeOptions.down?.label || 'Seen',
          gesture: swipeOptions.down?.gesture ?? true,
        },
      };
    }

    // Default swipe options
    return {
      right: { enabled: true, label: 'Like', gesture: true },
      left: { enabled: true, label: 'Dislike', gesture: true },
      up: { enabled: true, label: 'Maybe', gesture: true },
      down: { enabled: true, label: 'Seen', gesture: true },
    };
  }, [swipeOptions]);

  const hasHistory = swipeHistory.length > 0;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      height={height}
      maxHeight={maxHeight}
      showHandle={true}
      showCloseButton={true}
      closeButtonText={closeButtonText}
      scoped={scoped}
      className={`${styles.historyDrawer} ${className}`.trim()}
    >
      <div className={styles.historyDrawerContent}>
        {!hasHistory ? (
          <div className={styles.historyDrawerEmpty}>
            <p>No swipe history yet</p>
            <p className={styles.historyDrawerEmptyHint}>
              Swipe some cards to see them here
            </p>
          </div>
        ) : (
          <Summary
            cardsByDirection={cardsByDirection}
            swipeOptions={effectiveSwipeOptions}
            endCardType={summaryEndCardType}
            tabsBackgroundColor={summaryTabsBackgroundColor}
            tabsBorderColor={summaryTabsBorderColor}
            cardItemBackgroundColor={summaryCardItemBackgroundColor}
            cardItemTextColor={summaryCardItemTextColor}
            contentBackgroundColor={summaryContentBackgroundColor}
            explanationVisible={summaryExplanationVisible}
            onCardClick={onCardClick}
            visible={true}
          />
        )}
      </div>
    </Drawer>
  );
};
