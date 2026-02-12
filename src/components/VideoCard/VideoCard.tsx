import React, { useEffect, useRef } from 'react';
import { VideoCard as VideoCardType } from '../../types/card';
import styles from './VideoCard.module.css';

export interface VideoCardProps {
  card: VideoCardType;
  cardIndex?: number;
  /** Whether the card is currently active/visible */
  isActive?: boolean;
  /** Whether the video is muted */
  isMuted: boolean;
  /** Video volume (0-1) */
  volume?: number;
  /** Whether the video should start loading */
  ready?: boolean;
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
  /** Callback when video is ready to play */
  onVideoReady?: (videoElement: HTMLVideoElement | null) => void;
  /** Callback when video should start playing */
  onPlayRequested?: (videoElement: HTMLVideoElement | null) => void;
}

/**
 * VideoCard component - Only supports HLS format videos (.m3u8)
 * The component uses the hls-video custom element which requires HLS video streams
 * This is a pure component that receives all configuration via props
 */
export const VideoCard: React.FC<VideoCardProps> = ({
  card,
  cardIndex = 0,
  isActive = false,
  isMuted,
  volume = 0.5,
  onVideoReady,
  onPlayRequested,
  ready = true,
  innerGradient,
  innerGradientColor = 'rgba(0, 0, 0, 1)',
  cardTitleSize = 22,
  cardTitlePosition = 10,
  className = '',
}) => {
  const videoRef = useRef<any>(null);

  // Notify parent when video element is ready
  useEffect(() => {
    if (videoRef.current && onVideoReady && ready) {
      onVideoReady(videoRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]); // Only depend on ready, not onVideoReady to avoid infinite loops

  // Request play when card becomes active
  useEffect(() => {
    if (isActive && videoRef.current && onPlayRequested && ready) {
      onPlayRequested(videoRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, ready]); // Only depend on isActive and ready, not onPlayRequested to avoid infinite loops

  // Update video properties when props change
  useEffect(() => {
    if (videoRef.current && ready) {
      videoRef.current.muted = isMuted;
      if (videoRef.current.volume !== undefined) {
        videoRef.current.volume = volume;
      }
    }
  }, [isMuted, volume, ready]);

  // Set video attributes after mount
  useEffect(() => {
    if (!videoRef.current || !card.videoUrl) return;

    const videoElement = videoRef.current;
    
    // Set src attribute
    videoElement.setAttribute('src', card.videoUrl);
    
    // Set poster if available
    if (card.videoThumbnail) {
      videoElement.poster = card.videoThumbnail;
      videoElement.setAttribute('poster', card.videoThumbnail);
    }

    // Ensure autoplay is false (browsers require user interaction)
    videoElement.autoplay = false;

    // Set initial mute state from prop
    videoElement.muted = isMuted;
  }, [card.videoUrl, card.videoThumbnail, isMuted]);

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

  // Determine preload strategy
  const preload = cardIndex === 0 || cardIndex === 1 ? 'none' : 'auto';

  return (
    <div
      id={card.id || undefined}
      className={`${styles.card} ${className}`.trim()}
    >
      {/* Video Container */}
      {card.videoUrl && ready && (
        <div className={styles.videoContainer}>
          {/* @ts-ignore - hls-video is a custom element */}
          <hls-video
            ref={videoRef}
            id={`video-card-${card.id}`}
            class={styles.cardVideo}
            src={card.videoUrl}
            muted={isMuted}
            loop={true}
            playsInline={true}
            preload={preload}
            {...(card.videoThumbnail ? { poster: card.videoThumbnail } : {})}
          />
        </div>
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
