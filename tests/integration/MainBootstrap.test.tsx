import { beforeEach, describe, expect, it, vi } from 'vitest';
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
});
