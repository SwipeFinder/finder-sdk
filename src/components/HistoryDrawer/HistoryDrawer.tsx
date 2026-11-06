import React, { useMemo } from 'react';
import { Drawer } from '../Drawer/Drawer';
import { Summary } from '../Summary/Summary';
import { SwipeHistoryEntry, SwipeDirection } from '../../types/swipe';
import { NavigationUIConfig, SummaryUIConfig, HistoryUIConfig } from '../../types/FeedUIConfig';
import styles from './HistoryDrawer.module.css';
import { fontFamilyStyle, fontWeightProps, textTransformStyle } from '../../utils/fonts';

export interface HistoryDrawerProps {
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Callback when drawer should be closed */
  onClose: () => void;
  /** Swipe history entries to display */
  swipeHistory: SwipeHistoryEntry[];
  /** Function to get cards by direction */
  getCardsByDirection: (direction: SwipeDirection) => any[];
  /** History UI configuration */
  historyUIConfig: HistoryUIConfig;
  /** Navigation UI configuration */
  navigationUIConfig: NavigationUIConfig;
  /** Summary UI configuration */
  summaryUIConfig: SummaryUIConfig;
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
  historyUIConfig,
  navigationUIConfig,
  summaryUIConfig,
  onCardClick,
  className = '',
  scoped = false,
}) => {
  const { drawerHeight, drawerMaxHeight, drawerCloseButtonText } = historyUIConfig;
  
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

  const drawer = (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      height={`${drawerHeight}%`}
      maxHeight={`${drawerMaxHeight}%`}
      showHandle={true}
      showCloseButton={true}
      closeButtonText={drawerCloseButtonText}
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

  const fontStyle = {
    ...fontFamilyStyle(summaryUIConfig.fontFamily),
    ...textTransformStyle(summaryUIConfig.textTransform),
  };
  const fontWeight = fontWeightProps(summaryUIConfig.fontWeight);
  return Object.keys(fontStyle).length > 0 || Object.keys(fontWeight).length > 0
    ? <div style={{ display: 'contents', ...fontStyle }} {...fontWeight}>{drawer}</div>
    : drawer;
};
