import React, { useLayoutEffect, useRef, useState } from 'react';
import { CardBase } from '../../types/card';
import styles from './CardWrapper.module.css';
import { CardUIConfig } from '../../types/FeedUIConfig';
import { fontFamilyStyle, fontWeightProps, textTransformStyle } from '../../utils/fonts';

/** Extra space (in px) added above the text block so the gradient fades in smoothly, not abruptly */
const GRADIENT_BOTTOM_FADE_PADDING = 40;
/** Fallback height (in px) used when there is no title/description content to measure against */
const GRADIENT_BOTTOM_DEFAULT_HEIGHT = 120;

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

  const cardRef = useRef<HTMLDivElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const [gradientBottomHeight, setGradientBottomHeight] = useState<number>(
    GRADIENT_BOTTOM_DEFAULT_HEIGHT,
  );

  const hasTextContent = Boolean(
    title.enabled || (description?.enabled && card.description),
  );

  // Keep the bottom gradient tall enough to always sit behind the title/description,
  // regardless of where they are positioned (title.positionBottom) or whether a
  // title is present at all (a card may have no title, only a description, or neither).
  useLayoutEffect(() => {
    if (!gradients.showBottom) {
      return undefined;
    }

    if (!hasTextContent || !cardRef.current || !textContainerRef.current) {
      setGradientBottomHeight(GRADIENT_BOTTOM_DEFAULT_HEIGHT);
      return undefined;
    }

    const updateHeight = () => {
      const cardEl = cardRef.current;
      const textEl = textContainerRef.current;
      if (!cardEl || !textEl) {
        return;
      }

      const cardRect = cardEl.getBoundingClientRect();
      const textRect = textEl.getBoundingClientRect();
      const requiredHeight = cardRect.bottom - textRect.top + GRADIENT_BOTTOM_FADE_PADDING;

      setGradientBottomHeight(
        Math.max(GRADIENT_BOTTOM_DEFAULT_HEIGHT, Math.min(requiredHeight, cardRect.height)),
      );
    };

    updateHeight();

    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(cardRef.current);
    resizeObserver.observe(textContainerRef.current);

    return () => resizeObserver.disconnect();
  }, [gradients.showBottom, hasTextContent, title.positionBottom, title.positionBottomPx, card.title, card.description]);

  return (
    <div
      id={card.id || undefined}
      ref={cardRef}
      className={`${styles.card} ${className}`.trim()}
    >
      {/* Card content (image or video) */}
      {children}

      {/* Gradients */}
      {gradients.showBottom && (
        <div
          className={styles.gradientBottom}
          style={{
            height: `${gradientBottomHeight}px`,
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
        {(title.enabled || (description?.enabled && card.description)) && (
          <div
            ref={textContainerRef}
            className={styles.cardTextContainer}
            style={{
              bottom: title.positionBottomPx !== undefined
                ? `${title.positionBottomPx}px`
                : `${title.positionBottom}%`,
            }}
          >
            {title.enabled && (
              <div
                className={styles.cardName}
                style={{
                  fontSize: `${title.textSize}px`,
                  ...fontFamilyStyle(title.fontFamily),
                  ...textTransformStyle(title.textTransform),
                  ...(title.containerWidth ? { maxWidth: `${title.containerWidth}px` } : {}),
                }}
                {...fontWeightProps(title.fontWeight)}
              >
                {card.title || ''}
              </div>
            )}
            {description?.enabled && card.description && (
              <div
                className={styles.cardDescription}
                style={{
                  fontSize: `${description.textSize}px`,
                  ...fontFamilyStyle(description.fontFamily),
                  ...textTransformStyle(description.textTransform),
                  ...(description.containerWidth ? { maxWidth: `${description.containerWidth}px` } : {}),
                }}
                {...fontWeightProps(description.fontWeight)}
              >
                {card.description}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
