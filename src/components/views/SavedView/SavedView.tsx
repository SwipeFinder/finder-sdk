import React from 'react';
import { ViewShell } from '../ViewShell/ViewShell';
import { SavedIcon } from '../../BottomNav/icons';
import { Card } from '../../../types/card';
import { isVideoCard } from '../../../guards/cardType.guard';
import styles from './SavedView.module.css';

export interface SavedViewProps {
  /** Saved (right-swiped) cards */
  cards: Card[];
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
export const SavedView: React.FC<SavedViewProps> = ({ cards, onRemove, onClear, onCardClick }) => {
  const hasCards = cards.length > 0;

  return (
    <ViewShell ariaLabel="Saved">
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
            <button type="button" className={styles.clearButton} onClick={onClear}>
              Clear all
            </button>
          </div>
          <ul className={styles.list}>
          {cards.map((card) => {
            if (card.type === 'ad') return null;
            const imageUrl = getImageUrl(card);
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            );
          })}
          </ul>
        </>
      )}
    </ViewShell>
  );
};
