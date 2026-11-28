import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const initSwipeFinderLauncher = vi.hoisted(() => vi.fn());

vi.mock('../../src/sdk/launcher', () => ({ initSwipeFinderLauncher }));

const loadBundle = () => import('../../src/sdk/loader');

describe('sdk.js loader', () => {
  beforeEach(() => {
    vi.resetModules();
    initSwipeFinderLauncher.mockReset().mockReturnValue({ open: vi.fn() });
  });

  afterEach(() => {
    delete window.SwipeFinderConfig;
    delete window.SwipeFinderLauncher;
  });

  it('boots the launcher from window.SwipeFinderConfig with the default backend', async () => {
    window.SwipeFinderConfig = { finderId: 'f-1', buttonColor: '#000' };
    await loadBundle();

    expect(initSwipeFinderLauncher).toHaveBeenCalledWith({
      backendUrl: 'https://finder.swipefinder.com',
      finderId: 'f-1',
      buttonColor: '#000',
    });
    expect(window.SwipeFinderLauncher).toBeDefined();
  });

  it('allows overriding the backend URL', async () => {
    window.SwipeFinderConfig = { finderId: 'f-1', backendUrl: 'https://staging.example.com' };
    await loadBundle();
    expect(initSwipeFinderLauncher).toHaveBeenCalledWith(
      expect.objectContaining({ backendUrl: 'https://staging.example.com' }),
    );
  });

  it('logs an error without a finderId', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    window.SwipeFinderConfig = {};
    await loadBundle();
    expect(initSwipeFinderLauncher).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(expect.stringContaining('missing configuration'));
  });

  it('does not initialize twice', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    window.SwipeFinderConfig = { finderId: 'f-1' };
    window.SwipeFinderLauncher = {} as any;
    await loadBundle();
    expect(initSwipeFinderLauncher).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalled();
  });

  it('reports launcher init errors instead of throwing', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    initSwipeFinderLauncher.mockImplementation(() => {
      throw new Error('boom');
    });
    window.SwipeFinderConfig = { finderId: 'f-1' };
    await expect(loadBundle()).resolves.toBeDefined();
    expect(error).toHaveBeenCalledWith('SwipeFinder: failed to initialize launcher.', expect.any(Error));
  });
});
