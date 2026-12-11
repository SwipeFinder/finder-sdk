import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UsageMeter } from '../../src/services/UsageMeter';

const ENDPOINT = 'https://api.example.com/api/finders/f-1/usage';

describe('UsageMeter', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const sentBodies = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body));

  it('builds the endpoint from the backend URL', () => {
    expect(UsageMeter.endpointFor('https://api.example.com/', 'f-1')).toBe(ENDPOINT);
  });

  it('reports only anonymous totals, without credentials, after the first delay', () => {
    const meter = new UsageMeter(ENDPOINT, { firstFlushDelayMs: 5_000, flushIntervalMs: 30_000 });
    meter.countCardView();
    meter.countCardView();
    meter.countAdView();

    vi.advanceTimersByTime(4_999);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(ENDPOINT);
    expect(init).toMatchObject({ method: 'POST', keepalive: true, credentials: 'omit' });
    expect(init.headers).toEqual({ 'Content-Type': 'text/plain' });
    expect(JSON.parse(init.body)).toEqual({ v: 1, c: 2, a: 1 });
  });

  it('batches later views into periodic reports and sends nothing when idle', () => {
    const meter = new UsageMeter(ENDPOINT, { firstFlushDelayMs: 5_000, flushIntervalMs: 30_000 });
    meter.countCardView();
    vi.advanceTimersByTime(5_000);

    meter.countCardView();
    meter.countCardView();
    meter.countCardView();
    vi.advanceTimersByTime(29_999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);

    vi.advanceTimersByTime(120_000);
    expect(sentBodies()).toEqual([
      { v: 1, c: 1, a: 0 },
      { v: 1, c: 3, a: 0 },
    ]);
  });

  it('reports the rest with sendBeacon when the page is hidden', () => {
    const sendBeacon = vi.fn().mockReturnValue(true);
    vi.stubGlobal('navigator', { ...navigator, sendBeacon });
    const meter = new UsageMeter(ENDPOINT);
    meter.start();
    meter.countCardView();

    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });

    expect(sendBeacon).toHaveBeenCalledTimes(1);
    expect(sendBeacon.mock.calls[0][0]).toBe(ENDPOINT);
    expect(fetchMock).not.toHaveBeenCalled();
    meter.stop();
  });

  it('flushes on stop and never reports the same views twice', () => {
    const meter = new UsageMeter(ENDPOINT);
    meter.start();
    meter.countAdView();
    meter.stop();
    vi.advanceTimersByTime(60_000);
    meter.stop();

    expect(sentBodies()).toEqual([{ v: 1, c: 0, a: 1 }]);
  });
});
