import React, { useEffect, useRef } from 'react';
import { ImageCard as ImageCardType } from '../../../types/card';
import styles from './ImageComponent.module.css';

export interface ImageWrapperProps {
  card: ImageCardType;
  /** Callback when image is loaded */
  onImageReady?: (imageElement: HTMLImageElement | null) => void;
  /** Whether the image should start loading */
  ready?: boolean;
  /** Whether to lazy load the image */
  lazyLoad?: boolean;
  /** Additional CSS class name */
  className?: string;
}

/**
 * ImageComponent - Pure component that renders an image
 * This is a pure component that receives all data via props and communicates through callback functions
 */
export const ImageWrapper: React.FC<ImageWrapperProps> = ({
  card,
  onImageReady,
  ready = true,
  lazyLoad = false,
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

  return (
    <>
      {card.imageUrl && ready && (
        <img
          ref={imageRef}
          src={card.imageUrl}
          alt={card.title || ''}
          loading={lazyLoad ? 'lazy' : 'eager'}
          className={`${styles.image} ${className}`.trim()}
        />
      )}
    </>
  );
};
