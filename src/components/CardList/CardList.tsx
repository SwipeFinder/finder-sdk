import React from 'react';
import { Card } from '../../types/card';
import styles from './CardList.module.css';

export interface CardListProps {
  cards: (Card | { card: Card })[];
  clickable?: boolean;
  padding?: string;
  layout?: 'list' | 'grid';
  onCardClick?: (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => void;
  cardItemBackgroundColor?: string;
  cardItemTextColor?: string;
}

export const CardList: React.FC<CardListProps> = ({
  cards,
  clickable = false,
  padding = '20px',
  layout = 'list',
  onCardClick,
  cardItemBackgroundColor,
  cardItemTextColor,
}) => {
  const handleCardClick = (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => {
    if (onCardClick) {
      onCardClick(cardId, cardUrl, cardPosition);
    }
  };

  // Default colors if not provided
  const defaultBackgroundColor = '#F2F2F2';
  const defaultTextColor = '#181818';
  const effectiveBackgroundColor = cardItemBackgroundColor || defaultBackgroundColor;
  const effectiveTextColor = cardItemTextColor || defaultTextColor;

  // Grid layout - only shows images in a 2-column grid
  if (layout === 'grid') {
    const gridContainerStyle: React.CSSProperties = {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px',
      padding: '20px',
      boxSizing: 'border-box',
    };

    const gridItemStyle: React.CSSProperties = {
      aspectRatio: '1',
      borderRadius: '8px',
      overflow: 'hidden',
      background: 'rgba(0, 0, 0, 0.05)',
      cursor: clickable ? 'pointer' : 'default',
    };

    const gridPlaceholderStyle: React.CSSProperties = {
      width: '100%',
      height: '100%',
      background: effectiveBackgroundColor,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '12px',
      color: effectiveTextColor,
    };

    return (
      <div className={styles.summaryGridContainer} style={gridContainerStyle}>
        {cards.map((item, index) => {
          const card = 'card' in item ? item.card : item;

          if (!card) {
            return null;
          }

          const imageUrl =
            card.type === 'image'
              ? card.imageUrl
              : card.summaryImage ?? card.videoThumbnail;

          return (
            <div
              key={card.id || index}
              className={`${styles.summaryGridItem} ${clickable ? styles.summaryGridItemClickable : ''}`}
              style={gridItemStyle}
              data-card-id={card.id || ''}
              data-card-url={card.url || ''}
              data-card-position={card.position || ''}
              onClick={
                clickable
                  ? () => handleCardClick(card.id, card.url, card.position)
                  : undefined
              }
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  className={styles.gridItemImage}
                  alt="Card image"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <div style={gridPlaceholderStyle}>No image</div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // List layout - shows image, title, and price
  const listContainerStyle: React.CSSProperties = {
    padding: padding === '0' ? '0' : padding,
    overscrollBehaviorY: 'contain',
    touchAction: 'pan-y',
    overflowY: 'auto',
    height: '100%',
    boxSizing: 'border-box',
  };

  const cardItemStyle: React.CSSProperties = {
    display: 'flex',
    gap: '8px',
    padding: '12px',
    borderRadius: '8px',
    background: effectiveBackgroundColor,
    color: effectiveTextColor,
    marginBottom: '8px',
    alignItems: 'center',
    cursor: clickable ? 'pointer' : 'default',
  };

  const cardImageStyle: React.CSSProperties = {
    width: '60px',
    height: '60px',
    borderRadius: '6px',
    objectFit: 'cover',
    flexShrink: 0,
  };

  const cardPlaceholderStyle: React.CSSProperties = {
    width: '60px',
    height: '60px',
    borderRadius: '6px',
    background: '#D9D9D9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    color: 'rgba(0, 0, 0, 0.5)',
    flexShrink: 0,
  };

  const cardContentStyle: React.CSSProperties = {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  };

  const cardTitleStyle: React.CSSProperties = {
    margin: '0 0 2px 0',
    fontSize: '14px',
    fontWeight: 600,
    lineHeight: 1.2,
    textAlign: 'left',
  };

  const cardPriceStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '12px',
    color: 'rgba(0, 0, 0, 0.7)',
    lineHeight: 1.2,
  };

  return (
    <div className={styles.cardListContainer} style={listContainerStyle}>
      {cards.map((item, index) => {
        // Handle different data structures - sometimes card is direct, sometimes nested
        const card = 'card' in item ? item.card : item;

        // Skip if card doesn't exist
        if (!card) {
          return null;
        }

        const imageUrl =
          card.type === 'image'
            ? card.imageUrl
            : card.summaryImage ?? card.videoThumbnail;

        return (
          <div
            key={card.id || index}
            className={styles.summaryCardItem}
            style={cardItemStyle}
            data-card-id={card.id || ''}
            data-card-url={card.url || ''}
            data-card-position={card.position || ''}
            onClick={
              clickable
                ? () => handleCardClick(card.id, card.url, card.position)
                : undefined
            }
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                className={styles.cardItemImage}
                alt="Card image"
                style={cardImageStyle}
              />
            ) : (
              <div style={cardPlaceholderStyle}>No image</div>
            )}
            <div className={styles.cardItemContent} style={cardContentStyle}>
              <h4 className={styles.cardItemTitle} style={cardTitleStyle}>
                {card.title || 'Untitled'}
              </h4>
              {card.price && (
                <p className={styles.cardItemPrice} style={cardPriceStyle}>
                  {card.price} {card.currency || ''}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
