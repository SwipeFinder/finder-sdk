import React, { useEffect, useRef } from 'react';
import { Card } from '../../lib/types';
import './ImageCard.css';

export interface ImageCardProps {
  card: Card;
  /** Callback when image is loaded */
  onImageReady?: (imageElement: HTMLImageElement | null) => void;
  /** Whether the image should start loading */
  ready?: boolean;
  /** Whether to lazy load the image */
  lazyLoad?: boolean;
  /** Inner gradient configuration */
  innerGradient?: 'none' | 'top' | 'bottom' | 'top-and-bottom';
  /** Card title font size in pixels */
  cardTitleSize?: number;
  /** Card title position from bottom in percentage */
  cardTitlePosition?: number;
  /** Direction text labels */
  directionLabels?: {
    right?: string;
    left?: string;
    up?: string;
    down?: string;
  };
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
  cardTitleSize = 22,
  cardTitlePosition = 10,
  directionLabels = {},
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

  // Get direction text labels
  const directionTexts = [
    {
      className: 'right-text',
      label: directionLabels.right || 'RIGHT',
    },
    {
      className: 'left-text',
      label: directionLabels.left || 'LEFT',
    },
    {
      className: 'up-text',
      label: directionLabels.up || 'UP',
    },
    {
      className: 'down-text',
      label: directionLabels.down || 'DOWN',
    },
  ];

  return (
    <div
      id={card.id || undefined}
      className={`card ${className}`.trim()}
    >
      {card.image && ready && (
        <img
          ref={imageRef}
          src={card.image}
          alt={card.title || ''}
          loading={lazyLoad ? 'lazy' : 'eager'}
        />
      )}

      {/* Gradients */}
      {gradients.showBottom && <div className="gradient-bottom" />}
      {gradients.showTop && <div className="gradient-top" />}

      {/* Card Content */}
      <div className="card-content">
        <div
          className="card-name"
          style={{
            fontSize: `${cardTitleSize}px`,
            bottom: `${cardTitlePosition}%`,
          }}
        >
          {card.title || ''}
        </div>
        <div className="card-bio"></div>
      </div>

      {/* Direction Texts */}
      {directionTexts.map((item) => (
        <div
          key={item.className}
          className={item.className}
          style={{ opacity: 0 }}
        >
          {item.label}
        </div>
      ))}
    </div>
  );
};
