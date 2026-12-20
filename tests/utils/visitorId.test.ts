import { afterEach, describe, expect, it, vi } from 'vitest';

const KEY = 'swipefinder_visitor_id';

describe('visitor ID', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  const load = () => import('../../src/utils/visitorId');

  it('gives one per-page ID without writing anything', async () => {
    const { getVisitorId } = await load();
    const id = getVisitorId();
    expect(id).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(getVisitorId()).toBe(id);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('stores the ID only when asked, and reuses it on later visits', async () => {
    const first = await load();
    const id = first.getVisitorId();
    first.persistVisitorId(id);
    expect(localStorage.getItem(KEY)).toBe(id);

    vi.resetModules(); // next page load
    const second = await load();
    expect(second.getVisitorId()).toBe(id);
  });

  it('does not overwrite a stored ID', async () => {
    localStorage.setItem(KEY, 'stored-12345678');
    const { getVisitorId, persistVisitorId } = await load();
    expect(getVisitorId()).toBe('stored-12345678');
    persistVisitorId('other-12345678');
    expect(localStorage.getItem(KEY)).toBe('stored-12345678');
  });

  it('ignores a malformed stored value', async () => {
    localStorage.setItem(KEY, '<script>');
    const { getVisitorId } = await load();
    expect(getVisitorId()).not.toBe('<script>');
  });

  it('works when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const { getVisitorId, persistVisitorId } = await load();
    const id = getVisitorId();
    expect(() => persistVisitorId(id)).not.toThrow();
    expect(getVisitorId()).toBe(id);
  });
});
