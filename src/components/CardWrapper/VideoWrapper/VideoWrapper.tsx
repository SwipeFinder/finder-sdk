import React, { useEffect, useRef } from 'react';
import 'hls-video-element';
import { VideoCard as VideoCardType } from '../../../types/card';
import styles from './VideoWrapper.module.css';

export interface VideoWrapperProps {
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
  /** Additional CSS class name */
  className?: string;
  /** Callback when video is ready to play */
  onVideoReady?: (videoElement: HTMLVideoElement | null) => void;
  /** Callback when video should start playing */
  onPlayRequested?: (videoElement: HTMLVideoElement | null) => void;
}

/**
 * VideoComponent - Only supports HLS format videos (.m3u8)
 * The component uses the hls-video custom element which requires HLS video streams
 * This is a pure component that receives all configuration via props
 */
export const VideoWrapper: React.FC<VideoWrapperProps> = ({
  card,
  cardIndex = 0,
  isActive = false,
  isMuted,
  volume = 0.5,
  onVideoReady,
  onPlayRequested,
  ready = true,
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
  // Only unmute after video is already playing to avoid breaking autoplay policy
  useEffect(() => {
    if (videoRef.current && ready) {
      if (isMuted) {
        // Muting is always safe
        videoRef.current.muted = true;
      } else if (!videoRef.current.paused) {
        // Only unmute if video is already playing
        videoRef.current.muted = false;
      }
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
  }, [card.videoUrl, card.videoThumbnail]);

  // Determine preload strategy - first card should preload to enable autoplay
  const preload = cardIndex === 0 ? 'auto' : 'none';

  return (
    <>
      {card.videoUrl && ready && (
        <div className={styles.videoContainer}>
          {/* @ts-ignore - hls-video is a custom element */}
          <hls-video
            ref={videoRef}
            id={`video-card-${card.id}`}
            class={styles.cardVideo}
            src={card.videoUrl}
            muted
            loop={true}
            playsInline={true}
            preload={preload}
            {...(card.videoThumbnail ? { poster: card.videoThumbnail } : {})}
          />
        </div>
      )}
    </>
  );
};
