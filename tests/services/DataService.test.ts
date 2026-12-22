import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataService } from '../../src/services/DataService';
import { jsonResponse } from '../fixtures';

const BACKEND = 'https://api.example.com';
const FINDER = 'finder-1';

const apiResponse = (overrides: Record<string, unknown> = {}) => ({
  finder: {
    card: { description: { textSize: 14, containerWidth: 80 }, title: { textSize: 20 } },
  },
  cards: {
    items: [
      { id: '1', type: 'image', title: 'Image', image: 'https://cdn.example.com/1.jpg' },
      { id: '2', type: 'article', title: 'Article', image: 'https://cdn.example.com/2.jpg' },
      { id: '3', type: 'video', title: 'Video', video: 'https://video.example.com/3.m3u8' },
      { id: '4', type: 'ad', campaignId: 'c-1' },
    ],
    pagination: { currentPage: 1, pageLimit: 10, totalCards: 4, totalPages: 1, hasNextPage: false, hasPrevPage: false },
    locations: [{ latitude: 1, longitude: 2 }],
  },
  categories: [{ id: 'cat-1', name: 'News' }],
  adsConfig: { adsEnabled: true, adsInterval: 3, campaignIds: ['c-1'] },
  ...overrides,
});

describe('DataService', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const lastRequestBody = () => JSON.parse(fetchMock.mock.calls[fetchMock.mock.calls.length - 1][1].body);

  describe('loadFeedPage', () => {
    it('asks for the given page with the feed filter and reports whether more follow', async () => {
      const more = apiResponse();
      (more.cards as { pagination: { hasNextPage: boolean } }).pagination.hasNextPage = true;
      fetchMock.mockResolvedValue(jsonResponse(more));
      const result = await new DataService().loadFeedPage(FINDER, BACKEND, { categoryIds: ['cat-1'], prompt: 'jazz', page: 3, limit: 20 });
      expect(lastRequestBody()).toEqual({ categories: ['cat-1'], exclude: [], page: 3, limit: 20, prompt: 'jazz' });
      expect(result.hasNextPage).toBe(true);
      expect(result.cards.length).toBeGreaterThan(0);
    });

    it('passes the first page paging on from loadFinderFromApi', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      const result = await new DataService().loadFinderFromApi(FINDER, BACKEND);
      expect(result.pagination).toMatchObject({ totalCards: 4, hasNextPage: false });
    });
  });

  describe('loadFinderFromApi', () => {
    it('POSTs to the queue endpoint and maps the response', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));

      const result = await new DataService().loadFinderFromApi(FINDER, BACKEND);

      expect(fetchMock).toHaveBeenCalledWith(
        `${BACKEND}/api/finders/${FINDER}/queue`,
        expect.objectContaining({ method: 'POST' }),
      );
      expect(lastRequestBody()).toEqual({ categories: [], exclude: [] });

      expect(result.cards).toEqual([
        { id: '1', type: 'image', title: 'Image', imageUrl: 'https://cdn.example.com/1.jpg' },
        { id: '2', type: 'article', title: 'Article', imageUrl: 'https://cdn.example.com/2.jpg' },
        { id: '3', type: 'video', title: 'Video', videoUrl: 'https://video.example.com/3.m3u8' },
        { id: '4', type: 'ad', campaignId: 'c-1' },
      ]);
      expect(result.locations).toEqual([{ latitude: 1, longitude: 2 }]);
      expect(result.categories).toEqual([{ id: 'cat-1', name: 'News' }]);
      expect(result.adsConfig).toEqual({ adsEnabled: true, adsInterval: 3, campaignIds: ['c-1'] });
    });

    it('defaults card description to enabled and keeps containerWidth', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      const { finder } = await new DataService().loadFinderFromApi(FINDER, BACKEND);
      expect(finder?.card?.description).toEqual({ enabled: true, textSize: 14, containerWidth: 80 });
      expect(finder?.card?.title).toEqual({ textSize: 20 });
    });

    it('respects an explicitly disabled description', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(apiResponse({ finder: { card: { description: { enabled: false, textSize: 12 } } } })),
      );
      const { finder } = await new DataService().loadFinderFromApi(FINDER, BACKEND);
      expect(finder?.card?.description).toEqual({ enabled: false, textSize: 12 });
    });

    it('sends categories, prompt and preview token when provided', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      await new DataService('preview-token').loadFinderFromApi(FINDER, BACKEND, ['a', 'b'], 'cats');
      expect(lastRequestBody()).toEqual({
        categories: ['a', 'b'],
        exclude: [],
        prompt: 'cats',
        previewToken: 'preview-token',
      });
    });

    it('falls back to url fields already present on the item', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(
          apiResponse({
            cards: {
              items: [{ id: '1', type: 'image', title: 'x', imageUrl: 'https://cdn.example.com/legacy.jpg' }],
              pagination: {},
            },
          }),
        ),
      );
      const { cards, locations } = await new DataService().loadFinderFromApi(FINDER, BACKEND);
      expect(cards[0]).toMatchObject({ imageUrl: 'https://cdn.example.com/legacy.jpg' });
      expect(locations).toEqual([]);
    });

    it('returns an empty result when the API fails', async () => {
      fetchMock.mockResolvedValue(jsonResponse({}, 500));
      await expect(new DataService().loadFinderFromApi(FINDER, BACKEND)).resolves.toEqual({
        finder: null,
        cards: [],
        locations: [],
        categories: [],
        adsConfig: null,
        recommendationEnabled: false,
        recommendationActive: false,
        pagination: null,
      });
    });

    it('reports whether the recommendation engine ordered the cards', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse({ recommendation: { enabled: true, confidence: 0 } })));
      expect((await new DataService().loadFinderFromApi(FINDER, BACKEND)).recommendationEnabled).toBe(true);
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      expect((await new DataService().loadFinderFromApi(FINDER, BACKEND)).recommendationEnabled).toBe(false);
    });

    it('does not re-rank for the holdout group', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(apiResponse({ recommendation: { enabled: true, variant: 'holdout', confidence: 0 } })),
      );
      const result = await new DataService().loadFinderFromApi(FINDER, BACKEND);
      expect(result.recommendationEnabled).toBe(false);
      expect(result.recommendationActive).toBe(true);
    });

    it('sends the session and visitor IDs', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      await new DataService().loadFinderFromApi(FINDER, BACKEND, undefined, undefined, { sessionId: 's-12345678', visitorId: 'v-12345678' });
      expect(lastRequestBody()).toMatchObject({ sessionId: 's-12345678', visitorId: 'v-12345678' });
    });

    it('returns an empty result on network errors', async () => {
      fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
      const result = await new DataService().loadFinderFromApi(FINDER, BACKEND);
      expect(result.cards).toEqual([]);
      expect(result.finder).toBeNull();
    });

    it('preconnects to the video CDN of returned video cards', async () => {
      // Unique origin: preconnect dedupes origins for the lifetime of the module.
      fetchMock.mockResolvedValue(
        jsonResponse(
          apiResponse({
            cards: { items: [{ id: 'v', type: 'video', title: 'v', video: 'https://unique-cdn.example.com/v.m3u8' }], pagination: {} },
          }),
        ),
      );
      await new DataService().loadFinderFromApi(FINDER, BACKEND);
      const links = Array.from(document.head.querySelectorAll('link[rel="preconnect"]')).map(
        (l) => (l as HTMLLinkElement).href,
      );
      expect(links).toContain('https://unique-cdn.example.com/');
    });
  });

  describe('loadCardsByCategories', () => {
    it('sends the visitor and their swipes only when given', async () => {
      const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ cards: { items: [] }, categories: [] })));
      vi.stubGlobal('fetch', fetchMock);
      const interactions = [{ cardId: 'a', direction: 'right' as const }];
      await new DataService().loadCardsByCategories(FINDER, BACKEND, ['cat-1'], undefined, { sessionId: 's', visitorId: 'v', interactions });
      await new DataService().loadCardsByCategories(FINDER, BACKEND, ['cat-1']);
      const bodies = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body));
      expect(bodies[0]).toEqual({ categories: ['cat-1'], exclude: [], sessionId: 's', visitorId: 'v', interactions });
      expect(bodies[1]).toEqual({ categories: ['cat-1'], exclude: [] });
    });

    it('returns mapped cards for the given categories', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      const result = await new DataService().loadCardsByCategories(FINDER, BACKEND, ['cat-1']);
      expect(lastRequestBody()).toEqual({ categories: ['cat-1'], exclude: [] });
      expect(result.cards).toHaveLength(4);
      expect(result.categories).toEqual([{ id: 'cat-1', name: 'News' }]);
    });

    it('throws when the API fails', async () => {
      fetchMock.mockResolvedValue(jsonResponse({}, 404));
      await expect(new DataService().loadCardsByCategories(FINDER, BACKEND, [])).rejects.toThrow('404');
    });
  });

  describe('fetchRecommendedCards', () => {
    const params = {
      interactions: [{ cardId: 'a', direction: 'right' as const }],
      exclude: ['a', 'b'],
      limit: 5,
      categoryIds: ['cat-1'],
    };

    it('sends the session interactions and maps the cards', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse({ recommendation: { enabled: true, confidence: 0.4 } })));
      const cards = await new DataService('token').fetchRecommendedCards(FINDER, BACKEND, params);
      expect(fetchMock.mock.calls[0][0]).toBe(`${BACKEND}/api/finders/${FINDER}/queue`);
      expect(lastRequestBody()).toEqual({
        categories: ['cat-1'],
        exclude: ['a', 'b'],
        interactions: [{ cardId: 'a', direction: 'right' }],
        limit: 5,
        previewToken: 'token',
      });
      expect(cards?.map((c) => c.id)).toEqual(['1', '2', '3', '4']);
    });

    it('sends the feed slot and the visitor identity', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse({ recommendation: { enabled: true } })));
      await new DataService().fetchRecommendedCards(FINDER, BACKEND, {
        ...params,
        slotOffset: 2,
        sessionId: 's-12345678',
        visitorId: 'v-12345678',
      });
      expect(lastRequestBody()).toMatchObject({ slotOffset: 2, sessionId: 's-12345678', visitorId: 'v-12345678' });
    });

    it('returns null when the Finder no longer uses recommendations', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      await expect(new DataService().fetchRecommendedCards(FINDER, BACKEND, params)).resolves.toBeNull();
    });

    it('throws on API errors', async () => {
      fetchMock.mockResolvedValue(jsonResponse({}, 402));
      await expect(new DataService().fetchRecommendedCards(FINDER, BACKEND, params)).rejects.toThrow('402');
    });
  });

  describe('searchCards', () => {
    it('sends pagination and prompt and returns pagination info', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      const result = await new DataService('tkn').searchCards(FINDER, BACKEND, 'query', 2, 20);
      expect(lastRequestBody()).toEqual({
        categories: [],
        exclude: [],
        page: 2,
        pageLimit: 20,
        prompt: 'query',
        previewToken: 'tkn',
      });
      expect(result.pagination.totalCards).toBe(4);
    });

    it('omits an empty prompt', async () => {
      fetchMock.mockResolvedValue(jsonResponse(apiResponse()));
      await new DataService().searchCards(FINDER, BACKEND, '', 1, 10);
      expect(lastRequestBody()).not.toHaveProperty('prompt');
    });

    it('throws when the API fails', async () => {
      fetchMock.mockResolvedValue(jsonResponse({}, 500));
      await expect(new DataService().searchCards(FINDER, BACKEND, 'q', 1, 10)).rejects.toThrow('500');
    });
  });

  describe('serveAd', () => {
    const serve = () => new DataService().serveAd(FINDER, BACKEND, 'c-1');
    const ad = {
      id: 'ad-1',
      name: 'Ad',
      assetUrl: 'https://cdn.example.com/ad.jpg',
      assetType: 'image',
      targetUrl: 'https://shop.example.com',
      language: 'en',
      assetWidth: 300,
      assetHeight: 600,
    };

    it('calls the serve endpoint for the campaign', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ campaignId: 'c-1', type: 'internal', ad }));
      await serve();
      expect(fetchMock).toHaveBeenCalledWith(`${BACKEND}/api/finders/${FINDER}/campaigns/c-1/serve`);
    });

    it('returns an internal ad', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ campaignId: 'c-1', type: 'internal', ad }));
      await expect(serve()).resolves.toEqual({ type: 'internal', ...ad });
    });

    it('treats a missing type as internal', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ campaignId: 'c-1', ad }));
      await expect(serve()).resolves.toMatchObject({ type: 'internal', id: 'ad-1' });
    });

    it('returns an external snippet', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ campaignId: 'c-1', type: 'external', externalSnippet: '<div>ad</div>', reloadScriptsPerCard: true }),
      );
      await expect(serve()).resolves.toEqual({
        type: 'external',
        externalSnippet: '<div>ad</div>',
        reloadScriptsPerCard: true,
      });
    });

    it('defaults reloadScriptsPerCard to false', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ campaignId: 'c-1', type: 'external', externalSnippet: '<i></i>' }));
      await expect(serve()).resolves.toMatchObject({ reloadScriptsPerCard: false });
    });

    it('returns null for an external ad without snippet or internal ad without asset', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse({ campaignId: 'c-1', type: 'external' }));
      await expect(serve()).resolves.toBeNull();
      fetchMock.mockResolvedValueOnce(jsonResponse({ campaignId: 'c-1', type: 'internal' }));
      await expect(serve()).resolves.toBeNull();
    });

    it('returns "limit_reached" on 403', async () => {
      fetchMock.mockResolvedValue(jsonResponse({}, 403));
      await expect(serve()).resolves.toBe('limit_reached');
    });

    it('returns null on other errors', async () => {
      fetchMock.mockResolvedValue(jsonResponse({}, 500));
      await expect(serve()).resolves.toBeNull();
      fetchMock.mockRejectedValue(new Error('offline'));
      await expect(serve()).resolves.toBeNull();
    });
  });

  describe('sendCampaignEvent', () => {
    it('POSTs the event payload', async () => {
      fetchMock.mockResolvedValue(jsonResponse({}));
      await new DataService().sendCampaignEvent(FINDER, BACKEND, 'c-1', 'click', 'ad-1');
      expect(fetchMock).toHaveBeenCalledWith(
        `${BACKEND}/api/finders/${FINDER}/campaigns/c-1/event`,
        expect.objectContaining({ method: 'POST', body: JSON.stringify({ event: 'click', adId: 'ad-1' }) }),
      );
    });

    it('swallows network errors', async () => {
      fetchMock.mockRejectedValue(new Error('offline'));
      await expect(
        new DataService().sendCampaignEvent(FINDER, BACKEND, 'c-1', 'impression', 'ad-1'),
      ).resolves.toBeUndefined();
    });
  });
});
