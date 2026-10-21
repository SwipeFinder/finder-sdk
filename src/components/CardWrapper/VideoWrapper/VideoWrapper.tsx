import React, { useEffect, useRef } from 'react';
// UMD build: the only one that bundles the transmuxing Web Worker (hls.mjs runs it on the main thread)
import Hls from 'hls.js/dist/hls.js';
import { VideoCard as VideoCardType } from '../../../types/card';
import styles from './VideoWrapper.module.css';

export interface VideoWrapperProps {
  card: VideoCardType;
  cardIndex?: number;
  /** Position of the card in the visible stack (0 = top/active, 1 = next, ...) */
  stackPosition?: number;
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

// Cards deeper in the stack than this don't preload anything until they move up
const MAX_PRELOAD_STACK_POSITION = 1;

/**
 * iPhone Safari has no regular MediaSource, only ManagedMediaSource (iOS 17.1+), which hls.js
 * would pick up. With MMS, WebKit decides when each player may buffer, and with several stacked
 * players playback is unreliable (stalls, cards that never start). Native HLS playback works
 * well there, so it's used whenever MMS would be the only option.
 */
function shouldUseNativeHls(video: HTMLVideoElement): boolean {
  const hasRegularMediaSource = typeof window !== 'undefined' && typeof window.MediaSource !== 'undefined';
  if (hasRegularMediaSource && Hls.isSupported()) return false;
  return video.canPlayType('application/vnd.apple.mpegurl') !== '';
}

/**
 * VideoComponent - Only supports HLS format videos (.m3u8)
 * Uses hls.js where regular Media Source Extensions are available and falls back to
 * native HLS playback (iPhone Safari, which only has ManagedMediaSource) otherwise.
 * This is a pure component that receives all configuration via props
 */
export const VideoWrapper: React.FC<VideoWrapperProps> = ({
  card,
  stackPosition = 0,
  isActive = false,
  isMuted,
  volume = 0.5,
  onVideoReady,
  onPlayRequested,
  ready = true,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const shouldPreload = stackPosition <= MAX_PRELOAD_STACK_POSITION;

  // Attach the HLS source. Must be declared before the play effect so the
  // video already has a source when playback is requested.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !card.videoUrl) return;

    // iPhone Safari: plain native playback, driven only by the `preload`
    // attribute and play()/pause() — no extra buffering tricks (they caused
    // WebKit to suspend the media session and stall playback)
    if (shouldUseNativeHls(video)) {
      video.src = card.videoUrl;
      return () => {
        video.removeAttribute('src');
        video.load();
      };
    }

    const hls = new Hls({ enableWorker: true });
    hlsRef.current = hls;

    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (!data.fatal) return;
      switch (data.type) {
        case Hls.ErrorTypes.NETWORK_ERROR:
          hls.startLoad();
          break;
        case Hls.ErrorTypes.MEDIA_ERROR:
          hls.recoverMediaError();
          break;
        default:
          hls.destroy();
          hlsRef.current = null;
          break;
      }
    });

    hls.loadSource(card.videoUrl);
    hls.attachMedia(video);

    return () => {
      hls.destroy();
      hlsRef.current = null;
    };
  }, [ready, card.videoUrl]);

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

  return (
    <>
      {card.videoUrl && ready && (
        <div className={styles.videoContainer}>
          <video
            ref={videoRef}
            id={`video-card-${card.id}`}
            className={styles.cardVideo}
            muted
            loop
            playsInline
            preload={shouldPreload ? 'auto' : 'none'}
            {...(card.videoThumbnail ? { poster: card.videoThumbnail } : {})}
          />
        </div>
      )}
    </>
  );
};
