import React, { useEffect, useRef } from 'react';
import ReactHlsPlayer from 'react-hls-player';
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
 * The component uses react-hls-player which requires HLS video streams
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
  const videoRef = useRef<HTMLVideoElement>(null);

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

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready) return;

    const handlePlaying = () => {
      if (!isMuted && video.muted) {
        video.muted = false;
      }
    };

    video.addEventListener('playing', handlePlaying);
    return () => {
      video.removeEventListener('playing', handlePlaying);
    };
  }, [isMuted, ready]);


  // Determine preload strategy - first card should preload to enable autoplay
  const preload = cardIndex === 0 ? 'auto' : 'none';

  return (
    <>
      {card.videoUrl && ready && (
        <div className={styles.videoContainer}>
          <ReactHlsPlayer
            playerRef={videoRef}
            id={`video-card-${card.id}`}
            className={styles.cardVideo}
            src={card.videoUrl}
            muted
            loop
            playsInline
            preload={preload}
            {...(card.videoThumbnail ? { poster: card.videoThumbnail } : {})}
          />
        </div>
      )}
    </>
  );
};
