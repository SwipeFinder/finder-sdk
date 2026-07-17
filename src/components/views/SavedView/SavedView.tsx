import React from 'react';
import { ViewShell } from '../ViewShell/ViewShell';
import { SavedIcon } from '../../BottomNav/icons';
import { Card } from '../../../types/card';
import { Location } from '../../../types/location';
import { isVideoCard } from '../../../guards/cardType.guard';
import styles from './SavedView.module.css';

export interface SavedViewProps {
  /** Saved (right-swiped) cards */
  cards: Card[];
  /** Geographic locations associated with the cards, if any */
  locations?: Location[];
  /** Remove a single saved card */
  onRemove: (cardId: string) => void;
  /** Clear all saved cards */
  onClear: () => void;
  /** Callback when a saved card is clicked */
  onCardClick?: (card: Card) => void;
}

function getImageUrl(card: Card): string | undefined {
  if (card.type === 'image' || card.type === 'article') return card.imageUrl;
  if (isVideoCard(card)) return card.summaryImage ?? card.videoThumbnail;
  return undefined;
}

/**
 * SavedView - Dedicated view listing cards the user swiped right ("yes").
 * Data is persisted in localStorage by the caller.
 */
export const SavedView: React.FC<SavedViewProps> = ({
  cards,
  locations = [],
  onRemove,
  onClear,
  onCardClick,
}) => {
  const hasCards = cards.length > 0;

  return (
    <ViewShell ariaLabel="Saved" flush>
      <div className={styles.container}>
      {!hasCards ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>
            <SavedIcon />
          </span>
          <p className={styles.emptyTitle}>No saved items yet</p>
          <p className={styles.emptyHint}>Swipe right on a card to save it here.</p>
        </div>
      ) : (
        <>
          <div className={styles.toolbar}>
            <span className={styles.count}>
              {cards.length} saved
            </span>
            <button type="button" className={styles.clearButton} onClick={onClear}>
              Clear all
            </button>
          </div>
          <ul className={styles.list}>
          {cards.map((card) => {
            if (card.type === 'ad') return null;
            const imageUrl = getImageUrl(card);
            const location = locations.find((loc) => loc.cardId === card.id);
            return (
              <li key={card.id} className={styles.item}>
                <button
                  type="button"
                  className={styles.itemMain}
                  onClick={() => onCardClick?.(card)}
                >
                  <div className={styles.thumb}>
                    {imageUrl ? (
                      <img src={imageUrl} alt="" className={styles.thumbImg} />
                    ) : (
                      <span className={styles.thumbPlaceholder}>No image</span>
                    )}
                  </div>
                  <div className={styles.info}>
                    {card.title && <span className={styles.itemTitle}>{card.title}</span>}
                    {location && (
                      <span className={styles.itemLocation}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M12 21s-7-6.5-7-11.5A7 7 0 0 1 19 9.5C19 14.5 12 21 12 21z"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                          <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.8" />
                        </svg>
                        {location.name}
                      </span>
                    )}
                    {typeof card.price === 'number' && (
                      <span className={styles.itemPrice}>
                        {card.price} {card.currency || ''}
                      </span>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => onRemove(card.id)}
                  aria-label="Remove from saved"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            );
          })}
          </ul>
        </>
      )}
      </div>
    </ViewShell>
  );
};
