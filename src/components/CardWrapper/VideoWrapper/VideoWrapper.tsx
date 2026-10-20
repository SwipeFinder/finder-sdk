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

// Every card gets its own hls.js instance, which would otherwise start ABR from scratch
// and pick a low rendition for the first (6 s on Bunny) segment — visibly worse than the
// full-resolution poster. Share the measured bandwidth across instances and visits instead.
const BANDWIDTH_STORAGE_KEY = 'sf-hls-bandwidth';
// Used before anything was measured: lands on ~480p for Bunny's ladder
const DEFAULT_BANDWIDTH_ESTIMATE = 2_500_000;
// Above Bunny's top rendition (~4.3 Mbps 1080p). Capping keeps a measurement made on a fast
// connection from pinning the next session (maybe on mobile data) to a rendition it can't sustain.
const MAX_BANDWIDTH_ESTIMATE = 8_000_000;
// How long the card underneath waits for the active card's first measurement before preloading anyway
// (e.g. when the active card is an image and nothing gets measured)
const BANDWIDTH_WAIT_MS = 1000;

let sharedBandwidthEstimate: number | undefined = (() => {
  try {
    const stored = Number(localStorage.getItem(BANDWIDTH_STORAGE_KEY));
    return stored > 0 ? Math.min(stored, MAX_BANDWIDTH_ESTIMATE) : undefined;
  } catch {
    return undefined;
  }
})();
const bandwidthListeners = new Set<() => void>();

function rememberBandwidthEstimate(estimate: number): void {
  if (!Number.isFinite(estimate) || estimate <= 0) return;
  sharedBandwidthEstimate = Math.min(estimate, MAX_BANDWIDTH_ESTIMATE);
  bandwidthListeners.forEach(listener => listener());
  bandwidthListeners.clear();
  try {
    localStorage.setItem(BANDWIDTH_STORAGE_KEY, String(Math.round(sharedBandwidthEstimate)));
  } catch {
    // Storage unavailable (private mode, blocked third-party storage) — keep it in memory only
  }
}

// hls.js only starts on renditions of <= 30 fps, which on Bunny (720p/1080p keep the source's
// 50 fps) means 480p at most — so the start rendition is picked here instead: the best one whose
// first segment downloads within the time budget. The card underneath has more time, since it
// loads while the user is still watching the current card.
const START_TIME_BUDGET_SECONDS = { active: 2, background: 5 };
const ASSUMED_SEGMENT_SECONDS = 6; // Bunny Stream segment length; level playlists aren't loaded yet
const START_BANDWIDTH_FACTOR = 0.8;

function pickStartLevel(hls: Hls, estimate: number, budgetSeconds: number): number {
  const usableBandwidth = estimate * START_BANDWIDTH_FACTOR;
  // maxAutoLevel respects capLevelToPlayerSize
  for (let i = Math.min(hls.maxAutoLevel, hls.levels.length - 1); i > 0; i--) {
    const downloadSeconds = (hls.levels[i].maxBitrate * ASSUMED_SEGMENT_SECONDS) / usableBandwidth;
    if (downloadSeconds <= budgetSeconds) return i;
  }
  return 0;
}

/** Calls `callback` once a bandwidth estimate exists (or after a timeout). Returns a cancel function. */
function whenBandwidthKnown(callback: () => void): () => void {
  if (sharedBandwidthEstimate !== undefined) {
    callback();
    return () => {};
  }
  const timeout = setTimeout(() => {
    bandwidthListeners.delete(callback);
    callback();
  }, BANDWIDTH_WAIT_MS);
  const listener = () => {
    clearTimeout(timeout);
    callback();
  };
  bandwidthListeners.add(listener);
  return () => {
    clearTimeout(timeout);
    bandwidthListeners.delete(listener);
  };
}

/**
 * iPhone Safari has no regular MediaSource, only ManagedMediaSource (iOS 17.1+), which hls.js
 * picks up. With MMS, WebKit decides when each player may buffer, and with several stacked
 * players the cards below the first one never start (only the poster is shown).
 * Native HLS playback is reliable there, so it's used whenever MMS would be the only option.
 */
function shouldUseNativeHls(video: HTMLVideoElement): boolean {
  if (!Hls.isSupported()) return true;
  const hasRegularMediaSource = typeof window !== 'undefined' && typeof window.MediaSource !== 'undefined';
  return !hasRegularMediaSource && video.canPlayType('application/vnd.apple.mpegurl') !== '';
}

// iPhone Safari suspends the media session of a native HLS player that was paused while
// loading (which the warm-up below does on purpose) and can refuse to start one of several
// stacked players. Playback then stops at the end of the buffered range — or never starts —
// and play() alone doesn't resume it. Reloading the source at the current position does.
// How long a stall ('waiting'/'stalled' with no progress) may last before reloading:
const NATIVE_STALL_RECOVERY_DELAY_MS = 1500;
const NATIVE_STALL_RECOVERY_MAX_ATTEMPTS = 3;

/**
 * VideoComponent - Only supports HLS format videos (.m3u8)
 * Uses hls.js where Media Source Extensions are available and falls back to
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
  const loadStartedRef = useRef(false);
  const shouldPreload = stackPosition <= MAX_PRELOAD_STACK_POSITION;
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  // Attach the HLS source. Must be declared before the play effect so the
  // video already has a source when playback is requested.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !card.videoUrl) return;

    if (shouldUseNativeHls(video)) {
      // Marks the element for the native-HLS stall recovery effect below
      video.dataset.sfNativeHls = '1';
      video.src = card.videoUrl;
      return () => {
        delete video.dataset.sfNativeHls;
        video.removeAttribute('src');
        video.load();
      };
    }

    const hls = new Hls({
      enableWorker: true,
      // Loading is started by the effect below, once we know which rendition to start with
      autoStartLoad: false,
      startFragPrefetch: true,
      abrEwmaDefaultEstimate: sharedBandwidthEstimate ?? DEFAULT_BANDWIDTH_ESTIMATE,
      // Don't spend the first segment on the lowest rendition just to measure bandwidth
      testBandwidth: false,
      capLevelToPlayerSize: true,
      ...(isActiveRef.current ? ACTIVE_BUFFER : BACKGROUND_BUFFER),
    });
    hlsRef.current = hls;
    loadStartedRef.current = false;

    hls.on(Hls.Events.FRAG_LOADED, (_event, data) => {
      if (data.frag.type === 'main') {
        rememberBandwidthEstimate(hls.bandwidthEstimate);
      }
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

  // Start downloading once the card moves close enough to the top of the stack.
  // The active card starts right away; the one underneath waits for a bandwidth measurement
  // so its preloaded first segment isn't a low rendition (it also leaves the active card
  // the whole connection meanwhile). Native HLS playback follows the `preload` attribute instead.
  useEffect(() => {
    const hls = hlsRef.current;
    if (!hls || !shouldPreload || loadStartedRef.current) return;

    const start = (urgent = isActive) => {
      if (loadStartedRef.current || hlsRef.current !== hls) return;
      if (!hls.levels.length) {
        hls.once(Hls.Events.MANIFEST_PARSED, () => start(urgent));
        return;
      }
      loadStartedRef.current = true;
      // Without a measurement yet, leave the start rendition to hls.js
      if (sharedBandwidthEstimate !== undefined) {
        hls.bandwidthEstimate = sharedBandwidthEstimate;
        const budget = urgent ? START_TIME_BUDGET_SECONDS.active : START_TIME_BUDGET_SECONDS.background;
        hls.startLevel = pickStartLevel(hls, sharedBandwidthEstimate, budget);
      }
      hls.startLoad();
    };

    if (isActive) {
      start();
      return;
    }

    // The card underneath starts playing as soon as the card above is swiped away —
    // don't keep it waiting for a bandwidth measurement then
    const video = videoRef.current;
    const startNow = () => start(true);
    video?.addEventListener('play', startNow);
    const cancelWait = whenBandwidthKnown(() => start());
    return () => {
      video?.removeEventListener('play', startNow);
      cancelWait();
    };
  }, [shouldPreload, isActive, ready]);

  // iPhone Safari ignores preload="auto" for native HLS and only loads metadata. Briefly playing
  // the card underneath (muted) makes it buffer the first segment, so it starts instantly once
  // the card above is swiped away. Skipped if the feed has already started its playback meanwhile.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || hlsRef.current || isActive || !shouldPreload || !video.paused) return;
    if (video.dataset.sfWarmedUp) return;

    video.dataset.sfWarmedUp = '1';
    video.dataset.sfWarmup = '1';
    video.muted = true;
    const stopWarmup = () => {
      if (video.dataset.sfWarmup && !isActiveRef.current) video.pause();
      delete video.dataset.sfWarmup;
    };
    video.addEventListener('playing', stopWarmup, { once: true });
    video.play().catch(() => {
      delete video.dataset.sfWarmup;
    });
    return () => {
      video.removeEventListener('playing', stopWarmup);
      delete video.dataset.sfWarmup;
    };
  }, [shouldPreload, isActive, ready]);

  // Native HLS (iPhone) stall recovery — see NATIVE_STALL_RECOVERY_DELAY_MS above.
  // Only watches the active card; hls.js playback has its own error recovery.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || !isActive || !video.dataset.sfNativeHls) return;

    let attempts = 0;
    let timer: number | undefined;

    const hasDataAhead = () => {
      for (let i = 0; i < video.buffered.length; i++) {
        if (video.currentTime >= video.buffered.start(i) && video.currentTime < video.buffered.end(i) - 0.5) {
          return true;
        }
      }
      return false;
    };

    const recover = () => {
      timer = undefined;
      if (video.paused || hasDataAhead() || attempts >= NATIVE_STALL_RECOVERY_MAX_ATTEMPTS) return;
      attempts++;
      const position = video.currentTime;
      video.addEventListener(
        'loadedmetadata',
        () => {
          if (position > 0) video.currentTime = position;
          video.play().catch(() => {
            // Unmuted play() without a fresh gesture can be rejected — better muted than frozen
            video.muted = true;
            video.play().catch(() => {});
          });
        },
        { once: true }
      );
      // Drops the suspended session and starts a fresh one
      video.load();
    };

    const schedule = () => {
      if (timer === undefined) timer = window.setTimeout(recover, NATIVE_STALL_RECOVERY_DELAY_MS);
    };
    const cancel = () => {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
    };

    video.addEventListener('waiting', schedule);
    video.addEventListener('stalled', schedule);
    video.addEventListener('error', schedule);
    video.addEventListener('playing', cancel);
    video.addEventListener('timeupdate', cancel);
    // The stall may predate this effect (e.g. play() was issued during the swipe gesture,
    // before the card became active) — in that case no further event will fire, so check now
    if (!video.paused && !hasDataAhead()) schedule();

    return () => {
      cancel();
      video.removeEventListener('waiting', schedule);
      video.removeEventListener('stalled', schedule);
      video.removeEventListener('error', schedule);
      video.removeEventListener('playing', cancel);
      video.removeEventListener('timeupdate', cancel);
    };
  }, [isActive, ready]);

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
      } else if (!videoRef.current.paused && !videoRef.current.dataset.sfWarmup) {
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
      // The card underneath is only warming up its buffer and stays silent
      if (!isMuted && video.muted && !video.dataset.sfWarmup) {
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
