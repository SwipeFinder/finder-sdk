import React from 'react';
import { Card } from '../../lib/types';
import './CardList.css';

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

  const containerStyle: React.CSSProperties & {
    '--summary-card-item-background-color'?: string;
    '--summary-card-item-text-color'?: string;
  } = {
    ...(cardItemBackgroundColor && {
      '--summary-card-item-background-color': cardItemBackgroundColor,
    }),
    ...(cardItemTextColor && {
      '--summary-card-item-text-color': cardItemTextColor,
    }),
  };

  // Grid layout - only shows images in a 2-column grid
  if (layout === 'grid') {
    return (
      <div className="summary-grid-container" style={containerStyle}>
        {cards.map((item, index) => {
          const card = 'card' in item ? item.card : item;

          if (!card) {
            return null;
          }

          const imageUrl =
            card.type === 'image'
              ? card.image
              : card.summaryImage ?? card.videoThumbnail;

          return (
            <div
              key={card.id || index}
              className={`summary-grid-item${clickable ? ' clickable' : ''}`}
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
                  className="grid-item__image"
                  alt="Card image"
                />
              ) : (
                <div className="grid-item__placeholder">No image</div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // List layout - shows image, title, and price
  const containerClass =
    padding === '0' ? 'card-list-container--no-padding' : 'card-list-container';
  const paddingStyle =
    padding !== '20px' && padding !== '0' ? { padding } : undefined;

  const listContainerStyle: React.CSSProperties & {
    '--summary-card-item-background-color'?: string;
    '--summary-card-item-text-color'?: string;
  } = {
    ...paddingStyle,
    ...containerStyle,
  };

  return (
    <div className={containerClass} style={listContainerStyle}>
      {cards.map((item, index) => {
        // Handle different data structures - sometimes card is direct, sometimes nested
        const card = 'card' in item ? item.card : item;

        // Skip if card doesn't exist
        if (!card) {
          return null;
        }

        const imageUrl =
          card.type === 'image'
            ? card.image
            : card.summaryImage ?? card.videoThumbnail;

        return (
          <div
            key={card.id || index}
            className={`summary-card-item${clickable ? ' clickable' : ''}`}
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
                className="card-item__image"
                alt="Card image"
              />
            ) : (
              <div className="card-item__placeholder">No image</div>
            )}
            <div className="card-item__content">
              <h4 className="card-item__title">
                {card.title || 'Untitled'}
              </h4>
              {card.price && (
                <p className="card-item__price">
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
