import React, { useEffect, useRef } from 'react';
import { ImageCard as ImageCardType } from '../../types/card';
import styles from './ImageCard.module.css';

export interface ImageCardProps {
  card: ImageCardType;
  /** Callback when image is loaded */
  onImageReady?: (imageElement: HTMLImageElement | null) => void;
  /** Whether the image should start loading */
  ready?: boolean;
  /** Whether to lazy load the image */
  lazyLoad?: boolean;
  /** Inner gradient configuration */
  innerGradient?: 'none' | 'top' | 'bottom' | 'top-and-bottom';
  /** Inner gradient color (default: rgba(0, 0, 0, 1)) */
  innerGradientColor?: string;
  /** Card title font size in pixels */
  cardTitleSize?: number;
  /** Card title position from bottom in percentage */
  cardTitlePosition?: number;
  /** Additional CSS class name */
  className?: string;
}

/**
 * ImageCard component - Pure component that receives all configuration via props
 * This is a pure component that receives all data via props and communicates through callback functions
 */
export const ImageCard: React.FC<ImageCardProps> = ({
  card,
  onImageReady,
  ready = true,
  lazyLoad = false,
  innerGradient,
  innerGradientColor = 'rgba(0, 0, 0, 1)',
  cardTitleSize = 22,
  cardTitlePosition = 10,
  className = '',
}) => {
  const imageRef = useRef<HTMLImageElement>(null);

  // Notify parent when image is loaded
  useEffect(() => {
    if (imageRef.current && onImageReady && ready) {
      const handleLoad = () => {
        onImageReady(imageRef.current);
      };

      if (imageRef.current.complete) {
        // Image already loaded
        onImageReady(imageRef.current);
      } else {
        imageRef.current.addEventListener('load', handleLoad);
        return () => {
          imageRef.current?.removeEventListener('load', handleLoad);
        };
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]); // Only depend on ready, not onImageReady to avoid infinite loops

  // Determine gradient classes
  const getGradientClasses = (): { showTop: boolean; showBottom: boolean } => {
    if (!innerGradient) {
      return { showTop: false, showBottom: false };
    }

    const gradientValue = innerGradient.toLowerCase();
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
      {card.imageUrl && ready && (
        <img
          ref={imageRef}
          src={card.imageUrl}
          alt={card.title || ''}
          loading={lazyLoad ? 'lazy' : 'eager'}
        />
      )}

      {/* Gradients */}
      {gradients.showBottom && (
        <div 
          className={styles.gradientBottom}
          style={{
            background: `linear-gradient(transparent, ${innerGradientColor})`,
          }}
        />
      )}
      {gradients.showTop && (
        <div 
          className={styles.gradientTop}
          style={{
            background: `linear-gradient(${innerGradientColor}, transparent)`,
          }}
        />
      )}

      {/* Card Content */}
      <div className={styles.cardContent}>
        <div
          className={styles.cardName}
          style={{
            fontSize: `${cardTitleSize}px`,
            bottom: `${cardTitlePosition}%`,
          }}
        >
          {card.title || ''}
        </div>
      </div>
    </div>
  );
};
