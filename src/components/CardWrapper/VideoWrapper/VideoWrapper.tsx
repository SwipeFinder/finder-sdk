import React, { useEffect, useRef, useState } from 'react';
// UMD build: the only one that bundles the transmuxing Web Worker (hls.mjs runs it on the main thread).
// Light variant: no alternate audio/subtitle renditions, EME/DRM, CMCD or content steering —
// our streams carry muxed audio in every variant, so none of that is needed (~70 KB gzip less).
import Hls from 'hls.js/dist/hls.light.js';
import { VideoCard as VideoCardType } from '../../../types/card';
import styles from './VideoWrapper.module.css';
import {
  CAN_UNMUTE_PROGRAMMATICALLY,
  endWarmup,
  getActiveVideo,
  isPauseRequested,
  isPlayPending,
  isWarmingUp,
  playVideo,
  resumeMuted,
  startWarmup,
} from '../../../utils/mediaPlayback';
import { getReorderedMasterPlaylist, pickStartLevel } from '../../../utils/hlsStartQuality';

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
// Native HLS warm-up of the card underneath (see the effect in VideoWrapper):
// short delay so the feed's effects have registered the active video first
const WARMUP_START_DELAY_MS = 300;
// Max time the warm-up waits for the active video to start, so it doesn't compete with it
const WARMUP_WAIT_FOR_ACTIVE_MS = 3000;
// While warming up, the playhead is held near the start (rewound once it passes this point),
// so the buffer covers the beginning of the video and activation can rewind to 0 instantly.
const WARMUP_HOLD_SECONDS = 1;
// hls.js forward-buffer cap for a card that isn't active yet: enough for an instant start
// on activation without competing with the active video for bandwidth. hls.js sizes its
// buffer target as max(8 * maxBufferSize / bitrate, maxBufferLength) — minutes of video at
// typical bitrates — and maxMaxBufferLength is the only hard cap, so both are lowered.
const INACTIVE_MAX_BUFFER_SECONDS = 4;

/** Buffer limits for the hls.js player of an active vs. a not-yet-active card. */
function hlsBufferConfig(isActive: boolean): { maxBufferLength: number; maxMaxBufferLength: number } {
  if (isActive) {
    return {
      maxBufferLength: Hls.DefaultConfig.maxBufferLength,
      maxMaxBufferLength: Hls.DefaultConfig.maxMaxBufferLength,
    };
  }
  return { maxBufferLength: INACTIVE_MAX_BUFFER_SECONDS, maxMaxBufferLength: INACTIVE_MAX_BUFFER_SECONDS };
}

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

// Same check as shouldUseNativeHls, usable before the <video> element exists
// (needed to pick the right `preload` strategy at render time).
const IS_NATIVE_HLS_DEVICE = (() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof window.MediaSource !== 'undefined' && Hls.isSupported()) return false;
  try {
    return document.createElement('video').canPlayType('application/vnd.apple.mpegurl') !== '';
  } catch {
    return false;
  }
})();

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
  // Read when the hls.js player is created (its effect doesn't re-run on activation)
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;
  const shouldPreload = stackPosition <= MAX_PRELOAD_STACK_POSITION;
  // Shown until the video has actually presented a frame; prevents the white
  // card flash on iPhone, where a preloaded paused <video> often paints nothing.
  const [posterVisible, setPosterVisible] = useState(true);

  // iPhone Safari throttles pages with several buffering videos, which makes the
  // active one stall mid-playback. Let only the active card buffer aggressively;
  // the next card just fetches metadata (the poster overlay covers it visually).
  const preload = IS_NATIVE_HLS_DEVICE
    ? (isActive ? 'auto' : shouldPreload ? 'metadata' : 'none')
    : (shouldPreload ? 'auto' : 'none');

  // Attach the HLS source. Must be declared before the play effect so the
  // video already has a source when playback is requested.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !card.videoUrl) return;

    // iPhone Safari: native playback. The master playlist is fetched and reordered
    // so playback starts directly on the preferred (720p) rendition — Safari always
    // starts on the first listed variant, and Bunny lists 480p first. Served from a
    // blob: URL; any problem with it falls back to the original master URL.
    if (shouldUseNativeHls(video)) {
      let disposed = false;
      let objectUrl: string | null = null;
      const useMasterUrl = () => {
        if (!disposed) video.src = card.videoUrl;
      };
      getReorderedMasterPlaylist(card.videoUrl).then(playlist => {
        if (disposed) return;
        if (!playlist) {
          useMasterUrl();
          return;
        }
        objectUrl = URL.createObjectURL(new Blob([playlist], { type: 'application/vnd.apple.mpegurl' }));
        video.src = objectUrl;
        video.addEventListener('error', useMasterUrl, { once: true });
      });
      return () => {
        disposed = true;
        video.removeEventListener('error', useMasterUrl);
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        video.removeAttribute('src');
        video.load();
      };
    }

    const hls = new Hls({
      enableWorker: true,
      // Loading starts below, once the start level (720p) is known from the manifest
      autoStartLoad: false,
      ...hlsBufferConfig(isActiveRef.current),
    });
    hlsRef.current = hls;

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      const startLevel = pickStartLevel(hls.levels);
      if (startLevel >= 0) hls.startLevel = startLevel;
      hls.startLoad();
    });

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

  // hls.js reads its buffer limits on every loading tick, so changing them on the live
  // config lets the card buffer fully as soon as it becomes the active one.
  useEffect(() => {
    const hls = hlsRef.current;
    if (hls) Object.assign(hls.config, hlsBufferConfig(isActive));
  }, [isActive]);

  // iPhone Safari ignores preload="auto" for native HLS and only fetches metadata — and a
  // paused native HLS player gets its media session suspended by WebKit, so pausing after
  // a short warm-up still left a delay on activation. Instead the card underneath starts
  // playing muted and KEEPS playing, hidden behind the poster overlay (TikTok-style).
  // On activation the feed takes over (endWarmup) and rewinds it to the start.
  const warmedUpUrlRef = useRef<string | null>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !IS_NATIVE_HLS_DEVICE || hlsRef.current) return;
    if (isActive || !shouldPreload || warmedUpUrlRef.current === card.videoUrl) return;

    let cancelled = false;
    let waitTimeout: number | undefined;
    let activeVideo: HTMLVideoElement | null = null;

    // Keep the warming video at the beginning: rewinding within the buffered first
    // second is cheap, keeps WebKit's media session alive (a paused native HLS player
    // gets suspended) and — crucially — keeps the buffer at the START of the video.
    // Letting it play freely meant the activation rewind to 0 landed outside the
    // buffer: audio restarted at once, video hung on a frame and ABR dropped quality.
    const holdAtStart = () => {
      if (!isWarmingUp(video)) {
        video.removeEventListener('timeupdate', holdAtStart);
        return;
      }
      if (video.currentTime > WARMUP_HOLD_SECONDS) video.currentTime = 0;
    };

    const warmUp = () => {
      cleanupWait();
      if (cancelled || !video.paused || !video.isConnected) return;
      warmedUpUrlRef.current = card.videoUrl;
      video.muted = true;
      startWarmup(video);
      video.addEventListener('timeupdate', holdAtStart);
      playVideo(video).catch(() => {
        endWarmup(video);
        video.removeEventListener('timeupdate', holdAtStart);
        warmedUpUrlRef.current = null;
      });
    };

    function cleanupWait() {
      window.clearTimeout(waitTimeout);
      activeVideo?.removeEventListener('playing', warmUp);
      activeVideo = null;
    }

    // Don't compete for bandwidth with the active video while it's starting
    const startTimeout = window.setTimeout(() => {
      const active = getActiveVideo();
      if (!active || active === video || active.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
        warmUp();
        return;
      }
      activeVideo = active;
      active.addEventListener('playing', warmUp, { once: true });
      waitTimeout = window.setTimeout(warmUp, WARMUP_WAIT_FOR_ACTIVE_MS);
    }, WARMUP_START_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimeout);
      cleanupWait();
      video.removeEventListener('timeupdate', holdAtStart);
      // The warm-up flag is NOT cleared here: when this cleanup runs because the card
      // became active, the feed must still see the flag to rewind the video to 0.
    };
  }, [ready, isActive, shouldPreload, card.videoUrl]);

  // Hide the poster overlay once the video is really rendering frames — but only on
  // the active card: warm-up playback of the card underneath stays hidden behind it.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready) return;

    setPosterVisible(true);
    if (!isActive) return;

    const hide = () => setPosterVisible(false);
    const onTimeUpdate = () => {
      if (video.currentTime > 0.01) hide();
    };
    video.addEventListener('playing', hide);
    video.addEventListener('timeupdate', onTimeUpdate);
    return () => {
      video.removeEventListener('playing', hide);
      video.removeEventListener('timeupdate', onTimeUpdate);
    };
  }, [ready, isActive, card.videoUrl]);

  // Native HLS (iPhone Safari) stall watchdog: hls.js has its own gap controller,
  // but native playback can silently freeze mid-stream. If the active video is
  // supposed to be playing and currentTime stops advancing, nudge it forward
  // within the buffered range and call play() again.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !isActive || !IS_NATIVE_HLS_DEVICE) return;

    let lastTime = -1;
    let stalledTicks = 0;
    const interval = window.setInterval(() => {
      if (video.paused) {
        // Paused by the browser (not by the app) while active — resume, muted if needed
        if (!isPauseRequested(video) && !isPlayPending(video) && !video.ended && !document.hidden) {
          if (video.muted) playVideo(video).catch(() => {});
          else resumeMuted(video);
        }
        lastTime = video.currentTime;
        stalledTicks = 0;
        return;
      }
      if (video.seeking || video.ended) {
        lastTime = video.currentTime;
        stalledTicks = 0;
        return;
      }
      if (video.currentTime === lastTime) {
        stalledTicks++;
        if (stalledTicks >= 2) {
          stalledTicks = 0;
          try {
            const { buffered } = video;
            for (let i = 0; i < buffered.length; i++) {
              if (video.currentTime >= buffered.start(i) && video.currentTime < buffered.end(i) - 0.1) {
                video.currentTime = video.currentTime + 0.1;
                break;
              }
            }
          } catch {
            // buffered ranges may be temporarily unavailable — just retry play()
          }
          video.play().catch(() => {});
        }
      } else {
        stalledTicks = 0;
      }
      lastTime = video.currentTime;
    }, 1500);

    return () => window.clearInterval(interval);
  }, [ready, isActive, card.videoUrl]);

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

  // Update video properties when props change.
  // Muting is always safe. Unmuting is only done here where the platform allows it outside
  // a user gesture (iOS pauses the video otherwise; there the volume button unmutes the
  // active video synchronously) and never while play() is in flight (it would be rejected).
  useEffect(() => {
    const video = videoRef.current;
    if (video && ready) {
      if (isMuted) {
        video.muted = true;
      } else if (CAN_UNMUTE_PROGRAMMATICALLY && !video.paused && !isPlayPending(video)) {
        video.muted = false;
      }
      if (video.volume !== undefined) {
        video.volume = volume;
      }
    }
  }, [isMuted, volume, ready]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !CAN_UNMUTE_PROGRAMMATICALLY) return;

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

  // Recovery: if the browser pauses the active, unmuted video on its own (iOS does so when
  // it was unmuted without a user gesture), resume it muted instead of leaving it frozen.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !isActive) return;

    const handlePause = () => {
      if (isPauseRequested(video) || video.ended || video.muted || document.hidden) return;
      resumeMuted(video);
    };

    video.addEventListener('pause', handlePause);
    return () => {
      video.removeEventListener('pause', handlePause);
    };
  }, [ready, isActive, card.videoUrl]);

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
            preload={preload}
            {...(card.videoThumbnail ? { poster: card.videoThumbnail } : {})}
          />
          {card.videoThumbnail && (
            <img
              src={card.videoThumbnail}
              alt=""
              aria-hidden="true"
              className={`${styles.posterOverlay} ${posterVisible ? '' : styles.posterOverlayHidden}`.trim()}
              draggable={false}
            />
          )}
        </div>
      )}
    </>
  );
};
