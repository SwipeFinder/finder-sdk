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

// Cards deeper in the stack than this don't download anything until they move up
const MAX_PRELOAD_STACK_POSITION = 1;
// Buffer ahead for the card waiting underneath — enough for an instant start
// without stealing bandwidth from the active card. hls.js treats maxBufferLength
// as a minimum (it grows it up to maxBufferSize), so the hard cap is maxMaxBufferLength.
const BACKGROUND_BUFFER = { maxBufferLength: 4, maxMaxBufferLength: 4 };
const ACTIVE_BUFFER = { maxBufferLength: 30, maxMaxBufferLength: 60 };

/**
 * VideoComponent - Only supports HLS format videos (.m3u8)
 * Uses hls.js where Media Source Extensions are available and falls back to
 * native HLS playback (Safari on older iOS) otherwise.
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
  const loadStartedRef = useRef(false);
  const shouldPreload = stackPosition <= MAX_PRELOAD_STACK_POSITION;
  const shouldPreloadRef = useRef(shouldPreload);
  shouldPreloadRef.current = shouldPreload;
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  // Attach the HLS source. Must be declared before the play effect so the
  // video already has a source when playback is requested.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !card.videoUrl) return;

    if (!Hls.isSupported()) {
      video.src = card.videoUrl;
      return () => {
        video.removeAttribute('src');
        video.load();
      };
    }

    const hls = new Hls({
      enableWorker: true,
      autoStartLoad: shouldPreloadRef.current,
      startFragPrefetch: true,
      // Start around 360p instead of the default 500 kbps guess, ABR ramps up from there
      abrEwmaDefaultEstimate: 1_000_000,
      capLevelToPlayerSize: true,
      ...(isActiveRef.current ? ACTIVE_BUFFER : BACKGROUND_BUFFER),
    });
    hlsRef.current = hls;
    loadStartedRef.current = shouldPreloadRef.current;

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

  // Start downloading once the card moves close enough to the top of the stack.
  // Native HLS playback follows the `preload` attribute instead.
  useEffect(() => {
    const hls = hlsRef.current;
    if (!hls || !shouldPreload || loadStartedRef.current) return;
    loadStartedRef.current = true;
    hls.startLoad();
  }, [shouldPreload, ready]);

  // The active card buffers further ahead; the one underneath only a few seconds
  useEffect(() => {
    const hls = hlsRef.current;
    if (hls) {
      Object.assign(hls.config, isActive ? ACTIVE_BUFFER : BACKGROUND_BUFFER);
    }
  }, [isActive, ready]);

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
