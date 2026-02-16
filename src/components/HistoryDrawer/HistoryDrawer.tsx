import React, { useMemo } from 'react';
import { Drawer } from '../Drawer/Drawer';
import { Summary } from '../Summary/Summary';
import { SwipeHistoryEntry, SwipeDirection } from '../../types/swipe';
import { NavigationUIConfig, SummaryUIConfig } from '../../types/FeedUIConfig';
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
  /** Navigation UI configuration */
  navigationUIConfig: NavigationUIConfig;
  /** Summary UI configuration */
  summaryUIConfig: SummaryUIConfig;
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
  navigationUIConfig,
  summaryUIConfig,
  height = '70%',
  maxHeight = '90%',
  closeButtonText = 'Close',
  onCardClick,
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
            navigationUIConfig={navigationUIConfig}
            summaryUIConfig={summaryUIConfig}
            onCardClick={onCardClick}
            visible={true}
          />
        )}
      </div>
    </Drawer>
  );
};
