import React, { useEffect, useRef } from 'react';
import { ArticleCard as ArticleCardType } from '../../../types/card';
import styles from './ArticleWrapper.module.css';

export interface ArticleWrapperProps {
  card: ArticleCardType;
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
 * ArticleWrapper - Renders the image background for an article card.
 * The description text overlay is handled by CardWrapper using cardUIConfig.description.
 */
export const ArticleWrapper: React.FC<ArticleWrapperProps> = ({
  card,
  onImageReady,
  ready = true,
  lazyLoad = false,
  className = '',
}) => {
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imageRef.current && onImageReady && ready) {
      const handleLoad = () => {
        onImageReady(imageRef.current);
      };

      if (imageRef.current.complete) {
        onImageReady(imageRef.current);
      } else {
        imageRef.current.addEventListener('load', handleLoad);
        return () => {
          imageRef.current?.removeEventListener('load', handleLoad);
        };
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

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
