import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_MONITOR_URL, MonitorService } from '../../src/services/MonitorService';

describe('MonitorService', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    delete (window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL;
  });

  const event = {
    sessionId: 's-1',
    finderId: 'f-1',
    event: 'swipe',
    cardId: 'c-1',
    cardViewDuration: 1200,
    direction: 'right',
  };

  it('sends the event in snake_case to the explicit URL', () => {
    new MonitorService('https://monitor.example.com/events').sendEvent(event);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://monitor.example.com/events');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      session_id: 's-1',
      finder_id: 'f-1',
      event_type: 'swipe',
      card_id: 'c-1',
      card_view_duration: 1200,
      swipe_direction: 'right',
    });
  });

  it('falls back to the window-level URL', () => {
    (window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL = 'https://window.example.com';
    new MonitorService().sendEvent(event);
    expect(fetchMock.mock.calls[0][0]).toBe('https://window.example.com');
  });

  it('falls back to the default URL', () => {
    new MonitorService().sendEvent(event);
    expect(fetchMock.mock.calls[0][0]).toBe(DEFAULT_MONITOR_URL);
  });

  it('does not throw when the request fails', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error('offline'));
    expect(() => new MonitorService().sendEvent(event)).not.toThrow();
    await vi.waitFor(() => expect(warn).toHaveBeenCalled());
  });
});
