import React from 'react';
import { CardBase } from '../../types/card';
import styles from './CardWrapper.module.css';
import { CardUIConfig } from '../../types/FeedUIConfig';
import { CardCategories } from '../CardCategories/CardCategories';
import { useData } from '../../contexts/DataContext';

export interface CardProps {
  /** Card data for id and title */
  card: CardBase;

  /** Card UI configuration */
  cardUIConfig: CardUIConfig;

  /** Additional CSS class name */
  className?: string;
  /** Children to render inside the card (image or video) */
  children: React.ReactNode;
}

/**
 * Card component - Wrapper component for card content (image or video)
 * Handles common card features: gradients, title, and styling
 */
export const CardWrapper: React.FC<CardProps> = ({
  card,
  cardUIConfig,
  className = '',
  children,
}) => {
  const { categories } = useData();
  const { gradient, title, description } = cardUIConfig;

  const gradientColor = gradient.color || 'rgba(0, 0, 0, 1)';
  // Determine gradient classes
  const getGradientClasses = (): { showTop: boolean; showBottom: boolean } => {
    if (!gradient.type) {
      return { showTop: false, showBottom: false };
    }

    const gradientValue = gradient.type.toLowerCase();
    return {
      showTop: gradientValue === 'top' || gradientValue === 'top-and-bottom',
      showBottom: gradientValue === 'bottom' || gradientValue === 'top-and-bottom',
    };
  };

  const gradients = getGradientClasses();

  return (
    <div
      id={card.id || undefined}
      className={`${styles.card} ${className}`.trim()}
    >
      {/* Card content (image or video) */}
      {children}

      {/* Gradients */}
      {gradients.showBottom && (
        <div
          className={styles.gradientBottom}
          style={{
            background: `linear-gradient(transparent, ${gradientColor})`,
          }}
        />
      )}
      {gradients.showTop && (
        <div
          className={styles.gradientTop}
          style={{
            background: `linear-gradient(${gradientColor}, transparent)`,
          }}
        />
      )}

      {/* Card Content */}
      <div className={styles.cardContent}>
        {card.categoryIds && card.categoryIds.length > 0 && (
          <CardCategories
            categoryIds={card.categoryIds}
            categories={categories}
          />
        )}
        {title.enabled && (
          <div
            className={styles.cardName}
            style={{
              fontSize: `${title.textSize}px`,
              bottom: `${title.positionBottom}%`,
              ...(title.containerWidth ? { maxWidth: `${title.containerWidth}px` } : {}),
            }}
          >
            {card.title || ''}
          </div>
        )}
        {description?.enabled && card.type === 'article' && card.description && (
          <div
            className={styles.cardDescription}
            style={{
              fontSize: `${description.textSize}px`,
              bottom: `${description.positionBottom}%`,
              ...(description.containerWidth ? { maxWidth: `${description.containerWidth}px` } : {}),
            }}
          >
            {card.description}
          </div>
        )}
      </div>
    </div>
  );
};
