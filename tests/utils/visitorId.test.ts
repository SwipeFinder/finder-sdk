import { afterEach, describe, expect, it, vi } from 'vitest';

describe('getVisitorId', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it('creates an ID once and keeps it in localStorage', async () => {
    const { getVisitorId } = await import('../../src/utils/visitorId');
    const id = getVisitorId();
    expect(id).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(localStorage.getItem('swipefinder_visitor_id')).toBe(id);
    expect(getVisitorId()).toBe(id);
  });

  it('replaces a malformed stored value', async () => {
    localStorage.setItem('swipefinder_visitor_id', '<script>');
    const { getVisitorId } = await import('../../src/utils/visitorId');
    expect(getVisitorId()).not.toBe('<script>');
  });

  it('falls back to one per-page ID when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const { getVisitorId } = await import('../../src/utils/visitorId');
    const id = getVisitorId();
    expect(id).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(getVisitorId()).toBe(id);
  });
});
