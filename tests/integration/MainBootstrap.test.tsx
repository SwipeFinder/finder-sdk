import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MainBootstrap } from '../../src/containers/MainBootstrap/MainBootstrap';
import { DataService } from '../../src/services/DataService';
import { MonitorService } from '../../src/services/MonitorService';
import { defaultFeedUIConfig, sampleCategories } from '../../storybook/fixtures';
import { jsonResponse } from '../fixtures';

const BACKEND = 'https://api.example.com';

const queueResponse = {
  finder: defaultFeedUIConfig,
  cards: {
    items: [
      { id: 'c1', type: 'image', title: 'First card', image: 'https://cdn.example.com/1.jpg', url: 'https://example.com/1' },
      { id: 'c2', type: 'article', title: 'Second card', image: 'https://cdn.example.com/2.jpg', url: 'https://example.com/2' },
      { id: 'c3', type: 'image', title: 'Third card', image: 'https://cdn.example.com/3.jpg', url: 'https://example.com/3' },
    ],
    pagination: { currentPage: 1, pageLimit: 10, totalCards: 3, totalPages: 1, hasNextPage: false, hasPrevPage: false },
  },
  categories: sampleCategories,
  adsConfig: { adsEnabled: false, adsInterval: 0, campaignIds: [] },
};

describe('MainBootstrap (integration)', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn((url: string) =>
      Promise.resolve(url.endsWith('/queue') ? jsonResponse(queueResponse) : new Response(null, { status: 204 })),
    );
    vi.stubGlobal('fetch', fetchMock);
  });

  const renderApp = () =>
    render(
      <MainBootstrap
        dataService={new DataService()}
        monitorService={new MonitorService('https://monitor.example.com')}
        backendUrl={BACKEND}
        finderId="finder-1"
        disableAds
      />,
    );

  it('loads the finder from the API and renders its cards', async () => {
    renderApp();

    expect(await screen.findAllByText('First card')).not.toHaveLength(0);
    expect(fetchMock).toHaveBeenCalledWith(`${BACKEND}/api/finders/finder-1/queue`, expect.anything());
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
  });

  it('switches views from the bottom navigation', async () => {
    renderApp();
    await screen.findAllByText('First card');

    const saved = screen.getByRole('button', { name: 'Saved' });
    fireEvent.click(saved);
    await waitFor(() => expect(saved).toHaveAttribute('aria-pressed', 'true'));
    expect(screen.getByRole('button', { name: 'Feed' })).toHaveAttribute('aria-pressed', 'false');
  });

  describe('usage metering', () => {
    const usageUrl = `${BACKEND}/api/finders/finder-1/usage`;
    const usageCalls = () => fetchMock.mock.calls.filter(([url]) => url === usageUrl);
    const monitorCalls = () => fetchMock.mock.calls.filter(([url]) => url === 'https://monitor.example.com');

    const renderWith = (props: { collectEvents?: boolean; meterUsage?: boolean; previewToken?: string }) =>
      render(
        <MainBootstrap
          dataService={new DataService(props.previewToken)}
          monitorService={new MonitorService('https://monitor.example.com')}
          backendUrl={BACKEND}
          finderId="finder-1"
          disableAds
          collectEvents={props.collectEvents}
          meterUsage={props.meterUsage}
        />,
      );

    it('reports cards shown even without consent to interaction events', async () => {
      const { unmount } = renderWith({ collectEvents: false });
      await screen.findAllByText('First card');
      unmount();

      expect(monitorCalls()).toHaveLength(0);
      expect(usageCalls()).toHaveLength(1);
      const [, init] = usageCalls()[0];
      expect(init.credentials).toBe('omit');
      expect(JSON.parse(init.body)).toEqual({ v: 1, c: 1, a: 0 });
    });

    it('reports nothing for previews', async () => {
      const first = renderWith({ meterUsage: false });
      await screen.findAllByText('First card');
      first.unmount();
      const second = renderWith({ previewToken: 'signed-token' });
      await screen.findAllByText('First card');
      second.unmount();

      expect(usageCalls()).toHaveLength(0);
    });
  });
});

describe('MainBootstrap visitor ID (integration)', () => {
  const KEY = 'swipefinder_visitor_id';

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  const renderWith = (recommendation?: Record<string, unknown>) => {
    const fetchMock = vi.fn((url: string) =>
      Promise.resolve(
        url.endsWith('/queue')
          ? jsonResponse(recommendation ? { ...queueResponse, recommendation } : queueResponse)
          : new Response(null, { status: 204 }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(
      <MainBootstrap
        dataService={new DataService()}
        monitorService={new MonitorService('https://monitor.example.com')}
        backendUrl={BACKEND}
        finderId="finder-1"
        disableAds
      />,
    );
    return fetchMock;
  };

  const queueBody = (fetchMock: ReturnType<typeof vi.fn>) =>
    JSON.parse(fetchMock.mock.calls.find(([url]) => String(url).endsWith('/queue'))![1].body);

  it('stores nothing for a Finder without the recommendation engine', async () => {
    renderWith();
    expect(await screen.findAllByText('First card')).not.toHaveLength(0);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('stores the visitor ID it sent when the engine is on', async () => {
    const fetchMock = renderWith({ enabled: true, variant: 'ranked', confidence: 0 });
    expect(await screen.findAllByText('First card')).not.toHaveLength(0);
    await waitFor(() => expect(localStorage.getItem(KEY)).not.toBeNull());
    expect(localStorage.getItem(KEY)).toBe(queueBody(fetchMock).visitorId);
  });

  it('stores it for the holdout group too, so the group stays the same', async () => {
    renderWith({ enabled: true, variant: 'holdout' });
    expect(await screen.findAllByText('First card')).not.toHaveLength(0);
    await waitFor(() => expect(localStorage.getItem(KEY)).not.toBeNull());
  });
});

