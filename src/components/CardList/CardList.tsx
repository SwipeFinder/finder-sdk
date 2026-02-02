import React from 'react';
import { Card } from '../../lib/types';
import { monitorManager } from '../../lib/monitorManager';
import './CardList.css';

export interface CardListProps {
  cards: (Card | { card: Card })[];
  clickable?: boolean;
  padding?: string;
  cardStyle?: 'summary' | 'drawer';
}

export const CardList: React.FC<CardListProps> = ({
  cards,
  clickable = false,
  padding = '20px',
  cardStyle = 'summary',
}) => {
  const handleCardClick = (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => {
    // Send monitoring event before potentially opening link
    if (cardId) {
      monitorManager.sendClickEvent(cardId);
    }

    if (cardPosition && (window as any)[`clickTag${cardPosition}`]) {
      window.open((window as any)[`clickTag${cardPosition}`], '_blank');
    } else if (cardUrl) {
      window.open(cardUrl, '_blank');
    }
  };

  const containerClass =
    padding === '0' ? 'card-list-container--no-padding' : 'card-list-container';
  const paddingStyle =
    padding !== '20px' && padding !== '0' ? { padding } : undefined;

  return (
    <div className={containerClass} style={paddingStyle}>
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
        const cardClass =
          cardStyle === 'summary' ? 'summary-card-item' : 'drawer-card-item';

        return (
          <div
            key={card.id || index}
            className={`${cardClass}${clickable ? ' clickable' : ''}`}
            data-card-id={card.id || ''}
            data-card-url={card.url || ''}
            data-card-position={card.position || ''}
            onClick={
              clickable
                ? () =>
                    handleCardClick(card.id, card.url, card.position)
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
