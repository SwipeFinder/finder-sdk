import React, { useMemo } from 'react';
import { Drawer } from '../Drawer/Drawer';
import { CardList } from '../CardList/CardList';
import { SwipeHistoryEntry, SwipeDirection } from '../../lib/types';
import './HistoryDrawer.css';

export interface HistoryDrawerProps {
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Callback when drawer should be closed */
  onClose: () => void;
  /** Swipe history entries to display */
  swipeHistory: SwipeHistoryEntry[];
  /** Whether to group by direction */
  groupByDirection?: boolean;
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
  /** Card item background color */
  cardItemBackgroundColor?: string;
  /** Card item text color */
  cardItemTextColor?: string;
  /** Additional CSS class name */
  className?: string;
  /** Whether drawer should be scoped to parent container */
  scoped?: boolean;
}

/**
 * HistoryDrawer - Dumb component that displays swipe history in a drawer
 * Uses CardList component to display cards
 */
export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  swipeHistory,
  groupByDirection = false,
  height = '70%',
  maxHeight = '90%',
  closeButtonText = 'Close',
  onCardClick,
  cardItemBackgroundColor,
  cardItemTextColor,
  className = '',
  scoped = false,
}) => {
  // Group history by direction if requested
  const groupedHistory = useMemo(() => {
    if (!groupByDirection) {
      // Return all cards in chronological order (newest first)
      return {
        all: swipeHistory
          .slice()
          .reverse()
          .map(entry => entry.card),
      };
    }

    // Group by direction
    const groups: Record<SwipeDirection, SwipeHistoryEntry[]> = {
      right: [],
      left: [],
      up: [],
      down: [],
    };

    swipeHistory.forEach(entry => {
      groups[entry.direction].push(entry);
    });

    // Reverse each group to show newest first
    return {
      right: groups.right.reverse().map(entry => entry.card),
      left: groups.left.reverse().map(entry => entry.card),
      up: groups.up.reverse().map(entry => entry.card),
      down: groups.down.reverse().map(entry => entry.card),
    };
  }, [swipeHistory, groupByDirection]);

  // Get direction labels
  const directionLabels: Record<SwipeDirection, string> = {
    right: 'Liked',
    left: 'Disliked',
    up: 'Maybe',
    down: 'Seen',
  };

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
      className={`history-drawer ${className}`.trim()}
    >
      <div className="history-drawer-content">
        {!hasHistory ? (
          <div className="history-drawer-empty">
            <p>No swipe history yet</p>
            <p className="history-drawer-empty-hint">
              Swipe some cards to see them here
            </p>
          </div>
        ) : groupByDirection ? (
          <div className="history-drawer-grouped">
            {(Object.keys(groupedHistory) as SwipeDirection[]).map(direction => {
              const cards = groupedHistory[direction];
              if (cards.length === 0) return null;

              return (
                <div key={direction} className="history-drawer-group">
                  <h3 className="history-drawer-group-title">
                    {directionLabels[direction]} ({cards.length})
                  </h3>
                  <CardList
                    cards={cards}
                    clickable={!!onCardClick}
                    padding="0"
                    layout="list"
                    onCardClick={onCardClick}
                    cardItemBackgroundColor={cardItemBackgroundColor}
                    cardItemTextColor={cardItemTextColor}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="history-drawer-list">
            <h3 className="history-drawer-title">
              Swipe History ({swipeHistory.length})
            </h3>
            <CardList
              cards={groupedHistory.all}
              clickable={!!onCardClick}
              padding="0"
              layout="list"
              onCardClick={onCardClick}
              cardItemBackgroundColor={cardItemBackgroundColor}
              cardItemTextColor={cardItemTextColor}
            />
          </div>
        )}
      </div>
    </Drawer>
  );
};
