import React from 'react';
import { Card } from '../../types/card';
import { isAdCard, isVideoCard } from '../../guards/cardType.guard';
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
    return (
      <div className={styles.summaryGridContainer}>
        {cards.map((item, index) => {
          const card = 'card' in item ? item.card : item;

          if (!card || isAdCard(card)) {
            return null;
          }

          const imageUrl =
            card.type === 'image' || card.type === 'article'
              ? card.imageUrl
              : isVideoCard(card) ? (card.summaryImage ?? card.videoThumbnail) : undefined;

          return (
            <div
              key={card.id || index}
              className={`${styles.summaryGridItem} ${clickable ? styles.summaryGridItemClickable : ''}`}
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
                />
              ) : (
                <div 
                  className={styles.gridPlaceholder}
                  style={{
                    background: effectiveBackgroundColor,
                    color: effectiveTextColor,
                  }}
                >
                  No image
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // List layout - shows image, title, and price
  return (
    <div 
      className={styles.cardListContainer} 
      style={{
        padding: padding === '0' ? '0' : padding,
      }}
    >
      {cards.map((item, index) => {
        // Handle different data structures - sometimes card is direct, sometimes nested
        const card = 'card' in item ? item.card : item;

        // Skip if card doesn't exist or is an ad card
        if (!card || isAdCard(card)) {
          return null;
        }

        const imageUrl =
          card.type === 'image' || card.type === 'article'
            ? card.imageUrl
            : isVideoCard(card) ? (card.summaryImage ?? card.videoThumbnail) : undefined;

        return (
          <div
            key={card.id || index}
            className={`${styles.summaryCardItem} ${clickable ? styles.summaryCardItemClickable : ''}`}
            style={{
              background: effectiveBackgroundColor,
              color: effectiveTextColor,
            }}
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
              />
            ) : (
              <div className={styles.cardItemPlaceholder}>No image</div>
            )}
            <div className={styles.cardItemContent}>
              <h4 className={styles.cardItemTitle}>
                {card.title || 'Untitled'}
              </h4>
              {card.price && (
                <p className={styles.cardItemPrice}>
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
