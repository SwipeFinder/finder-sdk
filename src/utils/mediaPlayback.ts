/**
 * Shared media playback helpers.
 *
 * iOS/iPadOS WebKit only allows autoplay of muted videos and pauses (or rejects play() of)
 * any video that gets unmuted outside of a user gesture. Unlike Chrome, there is no
 * "sticky" user activation, so the SDK must only unmute synchronously inside a user
 * gesture handler there, directly on the active video element.
 */

/** iPhone/iPad WebKit (all iOS browsers use WebKit), incl. iPadOS reporting itself as Mac */
export const IS_IOS_WEBKIT = (() => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iP(hone|od|ad)/.test(ua)) return true;
  return /Macintosh/.test(ua) && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
})();

/** Whether videos may be unmuted outside of a user gesture (e.g. from React effects) */
export const CAN_UNMUTE_PROGRAMMATICALLY = !IS_IOS_WEBKIT;

const pauseRequested = new WeakSet<HTMLMediaElement>();
const playPending = new WeakSet<HTMLMediaElement>();

/** Pause initiated by the app (not by the browser) */
export function pauseVideo(video: HTMLMediaElement): void {
  pauseRequested.add(video);
  video.pause();
}

export function isPauseRequested(video: HTMLMediaElement): boolean {
  return pauseRequested.has(video);
}

/** play() that tracks whether a play request is in flight (muted must not change meanwhile) */
export async function playVideo(video: HTMLMediaElement): Promise<void> {
  pauseRequested.delete(video);
  playPending.add(video);
  try {
    await video.play();
  } finally {
    playPending.delete(video);
  }
}

export function isPlayPending(video: HTMLMediaElement): boolean {
  return playPending.has(video);
}

const warmingUp = new WeakSet<HTMLMediaElement>();

/** Marks a short muted play() of a not-yet-active video, done only to make it buffer */
export function startWarmup(video: HTMLMediaElement): void {
  warmingUp.add(video);
}

/** Ends a warm-up; called by the feed when it takes over playback so the warm-up won't pause it */
export function endWarmup(video: HTMLMediaElement): void {
  warmingUp.delete(video);
}

export function isWarmingUp(video: HTMLMediaElement): boolean {
  return warmingUp.has(video);
}

let activeVideo: HTMLVideoElement | null = null;

/** The video of the currently active card, used to unmute it synchronously in gesture handlers */
export function setActiveVideo(video: HTMLVideoElement | null): void {
  activeVideo = video;
}

export function getActiveVideo(): HTMLVideoElement | null {
  return activeVideo?.isConnected ? activeVideo : null;
}

type ForcedMuteListener = () => void;
const forcedMuteListeners = new Set<ForcedMuteListener>();

/** Subscribe to cases where playback had to fall back to muted (so the UI can reflect it) */
export function onForcedMute(listener: ForcedMuteListener): () => void {
  forcedMuteListeners.add(listener);
  return () => {
    forcedMuteListeners.delete(listener);
  };
}

export function notifyForcedMute(): void {
  forcedMuteListeners.forEach(listener => listener());
}

/**
 * Resume a video that the browser paused/blocked because it was unmuted without
 * a user gesture: mute it, report the state change and play again.
 */
export function resumeMuted(video: HTMLMediaElement): void {
  video.muted = true;
  notifyForcedMute();
  playVideo(video).catch(() => {});
}
