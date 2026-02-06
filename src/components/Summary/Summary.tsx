import React, { useState, useMemo, useEffect } from 'react';
import { Card } from '../../types/card';
import { SwipeDirection, SwipeOptionConfig } from '../../types/swipe';
import { CardList } from '../CardList/CardList';
import styles from './Summary.module.css';

// Import emoji SVG assets
import yesEmojiSrc from '../../assets/emoji/regular/yes.svg';
import noEmojiSrc from '../../assets/emoji/regular/no.svg';
import maybeEmojiSrc from '../../assets/emoji/regular/maybe.svg';
import seenEmojiSrc from '../../assets/emoji/regular/seen.svg';


export interface SummaryProps {
  /** Cards grouped by swipe direction */
  cardsByDirection: {
    right: Card[];
    left: Card[];
    up: Card[];
    down: Card[];
  };
  /** Swipe configuration */
  swipeOptions: {
    right: SwipeOptionConfig;
    left: SwipeOptionConfig;
    up: SwipeOptionConfig;
    down: SwipeOptionConfig;
  };
  /** Layout type for cards */
  endCardType?: 'list' | 'grid';
  /** Explanation text per direction */
  explanationTexts?: {
    right?: string;
    left?: string;
    up?: string;
    down?: string;
  };
  /** Background color for tabs */
  tabsBackgroundColor?: string;
  /** Border color for tabs */
  tabsBorderColor?: string;
  /** Background color for card items */
  cardItemBackgroundColor?: string;
  /** Text color for card items */
  cardItemTextColor?: string;
  /** Background color for content area */
  contentBackgroundColor?: string;
  /** Whether to show explanation text */
  explanationVisible?: boolean;
  /** Callback when card is clicked */
  onCardClick?: (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => void;
  /** Callback for share button */
  onShareClick?: (rightCardIds: string[], upCardIds: string[]) => void;
  /** Whether component should be visible */
  visible?: boolean;
  /** Additional CSS class */
  className?: string;
}

/**
 * Summary component - Pure component that receives all configuration via props
 * This is a pure component that receives all data via props and communicates through callback functions
 */
export const Summary: React.FC<SummaryProps> = ({
  cardsByDirection,
  swipeOptions,
  endCardType = 'list',
  explanationTexts = {},
  tabsBackgroundColor = '#f5f5f5',
  tabsBorderColor = '#e0e0e0',
  cardItemBackgroundColor = '#F2F2F2',
  cardItemTextColor = '#181818',
  contentBackgroundColor = '#ffffff',
  explanationVisible = false,
  onCardClick,
  onShareClick,
  visible = true,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<SwipeDirection | null>(null);

  // Emoji cache
  const emojiCache: { [key in SwipeDirection]: string } = {
    right: yesEmojiSrc,
    left: noEmojiSrc,
    up: maybeEmojiSrc,
    down: seenEmojiSrc,
  };

  // Map direction to action name for CSS classes
  const getActionName = (direction: SwipeDirection): string => {
    const actionMap: { [key in SwipeDirection]: string } = {
      right: 'like',
      left: 'dislike',
      up: 'maybe',
      down: 'seen',
    };
    return actionMap[direction];
  };

  // Get emoji button class based on action and active state
  const getEmojiButtonClass = (actionName: string, isActive: boolean): string => {
    const baseClass = styles.summaryEmojiButton;
    const actionClass = styles[`summaryEmoji${actionName.charAt(0).toUpperCase() + actionName.slice(1)}` as keyof typeof styles] || '';
    const activeClass = isActive ? styles.summaryEmojiButtonActive : '';
    const actionActiveClass = isActive ? (styles[`summaryEmoji${actionName.charAt(0).toUpperCase() + actionName.slice(1)}Active` as keyof typeof styles] || '') : '';
    return `${baseClass} ${actionClass} ${activeClass} ${actionActiveClass}`.trim();
  };

  // Get available swipe options (enabled ones)
  const availableOptions = useMemo(() => {
    return [
      { key: 'right' as SwipeDirection, config: swipeOptions.right },
      { key: 'up' as SwipeDirection, config: swipeOptions.up },
      { key: 'down' as SwipeDirection, config: swipeOptions.down },
      { key: 'left' as SwipeDirection, config: swipeOptions.left },
    ].filter((option) => option.config.enabled);
  }, [swipeOptions]);

  // Set initial active tab to first available option
  useEffect(() => {
    if (availableOptions.length > 0 && activeTab === null) {
      setActiveTab(availableOptions[0].key);
    }
  }, [availableOptions]);

  // Handle share button click
  const handleShareClick = () => {
    if (!onShareClick) return;

    const rightCardIds = cardsByDirection.right
      .map((card) => card.id)
      .filter((id): id is string => id !== undefined && id !== null && id !== '');

    const upCardIds = cardsByDirection.up
      .map((card) => card.id)
      .filter((id): id is string => id !== undefined && id !== null && id !== '');

    onShareClick(rightCardIds, upCardIds);
  };

  // Handle card click
  const handleCardClick = (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => {
    if (onCardClick) {
      onCardClick(cardId, cardUrl, cardPosition);
    }
  };

  // Get cards for a specific direction
  const getCardsForDirection = (direction: SwipeDirection): Card[] => {
    return cardsByDirection[direction] || [];
  };

  // Get explanation text for a direction
  const getExplanationText = (direction: SwipeDirection): string => {
    return explanationTexts[direction]?.replace(/\\A/g, '\n') || '';
  };

  if (!visible || availableOptions.length === 0) {
    return null;
  }

  const tabWidth = 100 / availableOptions.length;

  // Styles with inline values (no CSS variables)
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    width: '100%',
    backgroundColor: '#ffffff',
    overflow: 'hidden',
    position: 'relative',
  };

  const tabsStyle: React.CSSProperties = {
    display: 'flex',
    backgroundColor: tabsBackgroundColor,
    borderBottom: `1px solid ${tabsBorderColor}`,
    justifyContent: 'center',
    padding: '16px 20px',
  };

  const contentStyle: React.CSSProperties = {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: contentBackgroundColor,
    minHeight: 0, // Important for flex children to respect overflow
  };

  const explanationStyle: React.CSSProperties = {
    display: explanationVisible ? 'flex' : 'none',
    gap: '8px',
    padding: '12px',
    borderRadius: '8px',
    background: cardItemBackgroundColor,
    color: cardItemTextColor,
    alignItems: 'center',
    margin: '12px 20px 0 20px',
    fontSize: '14px',
    fontWeight: 600,
    lineHeight: 1.2,
    textAlign: 'center',
    justifyContent: 'center',
    whiteSpace: 'pre-wrap',
  };

  return (
    <div className={`${styles.summaryContainer} ${className}`.trim()} style={containerStyle}>
      {/* Tabs */}
      <div className={styles.summaryTabs} style={tabsStyle}>
        {availableOptions.map((option) => {
          const isActive = activeTab === option.key;
          const actionName = getActionName(option.key);
          return (
            <div
              key={option.key}
              className={`${styles.summaryTab} ${isActive ? styles.summaryTabActive : ''}`}
              style={{ width: `${tabWidth}%`, boxSizing: 'border-box' }}
              onClick={() => setActiveTab(option.key)}
            >
              <div className={`${styles.summaryEmojiItem} ${isActive ? styles.summaryEmojiItemActive : ''}`}>
                <div
                  className={getEmojiButtonClass(actionName, isActive)}
                >
                  <img
                    src={emojiCache[option.key]}
                    alt={option.config.label}
                    className={styles.summaryEmojiIcon}
                  />
                </div>
                <span className={styles.summaryEmojiLabel}>{option.config.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Content */}
      <div className={styles.summaryContent} style={contentStyle}>
        {availableOptions.map((option) => {
          const isActive = activeTab === option.key;
          const cards = getCardsForDirection(option.key);
          const explanationText = getExplanationText(option.key);

          return (
            <div
              key={option.key}
              className={`${styles.summaryPanel} ${isActive ? styles.summaryPanelActive : ''}`}
              data-panel={option.key}
              style={{
                minHeight: 0, // Important for flex children to respect overflow
              }}
            >
              {cards.length === 0 ? (
                <div className={styles.summaryEmptyState} style={{ color: cardItemTextColor }}>
                  <h3 className={styles.summaryEmptyStateText}>No cards</h3>
                </div>
              ) : (
                <>
                  {explanationText && (
                    <div
                      className={`${styles.summaryExplaination} ${styles[`summaryExplaination${option.key.charAt(0).toUpperCase() + option.key.slice(1)}` as keyof typeof styles] || ''}`}
                      style={explanationStyle}
                    >
                      {explanationText}
                    </div>
                  )}
                  <CardList
                    cards={cards}
                    clickable={true}
                    padding="20px"
                    layout={endCardType}
                    onCardClick={handleCardClick}
                    cardItemBackgroundColor={cardItemBackgroundColor}
                    cardItemTextColor={cardItemTextColor}
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Share Button */}
      {onShareClick && (
        <button
          className={styles.summaryShareButtonFixed}
          onClick={handleShareClick}
          aria-label="Share"
        >
          share
        </button>
      )}
    </div>
  );
};
