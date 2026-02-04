import React, { useEffect, useRef } from 'react';
import { Card } from '../../lib/types';
import './VideoCard.css';

export interface VideoCardProps {
  card: Card;
  cardIndex?: number;
  /** Whether the card is currently active/visible */
  isActive?: boolean;
  /** Whether the video is muted */
  isMuted: boolean;
  /** Video volume (0-1) */
  volume?: number;
  /** Callback when video is ready to play */
  onVideoReady?: (videoElement: HTMLVideoElement | null) => void;
  /** Callback when video should start playing */
  onPlayRequested?: (videoElement: HTMLVideoElement | null) => void;
  /** Whether the video should start loading */
  ready?: boolean;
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
  cardTitleSize = 22,
  cardTitlePosition = 10,
  directionLabels = {},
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
    if (!videoRef.current || !card.video) return;

    const videoElement = videoRef.current;
    
    // Set src attribute
    videoElement.setAttribute('src', card.video);
    
    // Set poster if available
    if (card.videoThumbnail) {
      videoElement.poster = card.videoThumbnail;
      videoElement.setAttribute('poster', card.videoThumbnail);
    }

    // Ensure autoplay is false (browsers require user interaction)
    videoElement.autoplay = false;

    // Set initial mute state from prop
    videoElement.muted = isMuted;
  }, [card.video, card.videoThumbnail, isMuted]);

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

  // Determine preload strategy
  const preload = cardIndex === 0 || cardIndex === 1 ? 'none' : 'auto';

  return (
    <div
      id={card.id || undefined}
      className={`card ${className}`.trim()}
    >
      {/* Video Container */}
      {card.video && ready && (
        <div className="video-container">
          {/* @ts-ignore - hls-video is a custom element */}
          <hls-video
            ref={videoRef}
            id={`video-card-${card.id}`}
            class="card-video"
            src={card.video}
            muted={isMuted}
            loop={true}
            playsInline={true}
            preload={preload}
            {...(card.videoThumbnail ? { poster: card.videoThumbnail } : {})}
          />
        </div>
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
