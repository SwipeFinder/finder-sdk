import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MainBootstrap } from '../../src/containers/MainBootstrap/MainBootstrap';
import { DataService } from '../../src/services/DataService';
import { MonitorService } from '../../src/services/MonitorService';
import { defaultFeedUIConfig, sampleCategories } from '../../storybook/fixtures';
import { jsonResponse } from '../fixtures';

const BACKEND = 'https://api.example.com';
const URL_BUTTON_TEXT = 'Open link';

const queueResponse = {
  finder: {
    ...defaultFeedUIConfig,
    tutorial: { ...defaultFeedUIConfig.tutorial!, enabled: false },
    urlButton: {
      text: URL_BUTTON_TEXT,
      fontSize: 14,
      textColor: '#ffffff',
      backgroundColor: '#000000',
      borderColor: '#000000',
      borderRadius: 6,
      paddingX: 10,
      paddingY: 5,
      opacity: 100,
      positionBottom: 0,
    },
  },
  cards: {
    items: [
      { id: 'c1', type: 'image', title: 'First card', imageUrl: 'https://cdn.example.com/1.jpg', url: 'https://example.com/1' },
      { id: 'c2', type: 'image', title: 'Second card', imageUrl: 'https://cdn.example.com/2.jpg', url: 'https://example.com/2' },
    ],
    pagination: { currentPage: 1, pageLimit: 10, totalCards: 2, totalPages: 1, hasNextPage: false, hasPrevPage: false },
  },
  categories: sampleCategories,
  // Every 2nd position is an ad slot: [c1, ad, c2]
  adsConfig: { adsEnabled: true, adsInterval: 2, campaignIds: ['camp-1'] },
};

const serveResponse = {
  campaignId: 'camp-1',
  type: 'internal',
  ad: {
    id: 'ad-1',
    name: 'Ad',
    assetUrl: 'https://cdn.example.com/ad.jpg',
    assetType: 'image',
    targetUrl: 'https://advertiser.example.com',
    language: 'en',
    assetWidth: 300,
    assetHeight: 600,
  },
};

describe('URL button on ad cards (integration)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.endsWith('/queue')) return Promise.resolve(jsonResponse(queueResponse));
        if (url.endsWith('/serve')) return Promise.resolve(jsonResponse(serveResponse));
        return Promise.resolve(new Response(null, { status: 204 }));
      }),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('hides the URL button as soon as the swipe towards an ad card is decided', async () => {
    render(
      <MainBootstrap
        dataService={new DataService()}
        monitorService={new MonitorService('https://monitor.example.com')}
        backendUrl={BACKEND}
        finderId="finder-1"
      />,
    );

    await screen.findAllByText('First card');
    expect(screen.getByRole('button', { name: URL_BUTTON_TEXT })).toBeInTheDocument();

    // Freeze the fly-out timer: the card index only advances once it fires.
    vi.useFakeTimers();
    fireEvent.click(screen.getByAltText('Yes'));

    expect(screen.queryByRole('button', { name: URL_BUTTON_TEXT })).not.toBeInTheDocument();

    // ...and it stays hidden once the ad card has become the current card.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(screen.queryByRole('button', { name: URL_BUTTON_TEXT })).not.toBeInTheDocument();
  });
});
