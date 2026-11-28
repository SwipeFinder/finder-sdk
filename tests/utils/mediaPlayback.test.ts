import { describe, expect, it, vi } from 'vitest';
import {
  CAN_UNMUTE_PROGRAMMATICALLY,
  IS_IOS_WEBKIT,
  endWarmup,
  getActiveVideo,
  isPauseRequested,
  isPlayPending,
  isWarmingUp,
  notifyForcedMute,
  onForcedMute,
  pauseVideo,
  playVideo,
  resumeMuted,
  setActiveVideo,
  startWarmup,
} from '../../src/utils/mediaPlayback';

const createVideo = () => {
  const video = document.createElement('video');
  vi.spyOn(video, 'pause').mockImplementation(() => {});
  return video;
};

describe('mediaPlayback', () => {
  it('detects a non-iOS environment in jsdom', () => {
    expect(IS_IOS_WEBKIT).toBe(false);
    expect(CAN_UNMUTE_PROGRAMMATICALLY).toBe(true);
  });

  it('tracks app-initiated pauses until the next play', async () => {
    const video = createVideo();
    vi.spyOn(video, 'play').mockResolvedValue();

    pauseVideo(video);
    expect(video.pause).toHaveBeenCalled();
    expect(isPauseRequested(video)).toBe(true);

    await playVideo(video);
    expect(isPauseRequested(video)).toBe(false);
  });

  it('marks play as pending while play() is in flight', async () => {
    const video = createVideo();
    let resolvePlay!: () => void;
    vi.spyOn(video, 'play').mockReturnValue(new Promise<void>((r) => (resolvePlay = r)));

    const pending = playVideo(video);
    expect(isPlayPending(video)).toBe(true);
    resolvePlay();
    await pending;
    expect(isPlayPending(video)).toBe(false);
  });

  it('clears the pending flag when play() rejects', async () => {
    const video = createVideo();
    vi.spyOn(video, 'play').mockRejectedValue(new Error('NotAllowedError'));
    await expect(playVideo(video)).rejects.toThrow('NotAllowedError');
    expect(isPlayPending(video)).toBe(false);
  });

  it('tracks warm-up state', () => {
    const video = createVideo();
    expect(isWarmingUp(video)).toBe(false);
    startWarmup(video);
    expect(isWarmingUp(video)).toBe(true);
    endWarmup(video);
    expect(isWarmingUp(video)).toBe(false);
  });

  it('returns the active video only while it is connected', () => {
    const video = createVideo();
    setActiveVideo(video);
    expect(getActiveVideo()).toBeNull();

    document.body.appendChild(video);
    expect(getActiveVideo()).toBe(video);

    setActiveVideo(null);
    expect(getActiveVideo()).toBeNull();
  });

  it('notifies forced-mute listeners until unsubscribed', () => {
    const listener = vi.fn();
    const unsubscribe = onForcedMute(listener);
    notifyForcedMute();
    unsubscribe();
    notifyForcedMute();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('resumeMuted mutes, notifies and plays again', () => {
    const video = createVideo();
    const play = vi.spyOn(video, 'play').mockResolvedValue();
    const listener = vi.fn();
    const unsubscribe = onForcedMute(listener);

    video.muted = false;
    resumeMuted(video);
    unsubscribe();

    expect(video.muted).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(play).toHaveBeenCalled();
  });
});
