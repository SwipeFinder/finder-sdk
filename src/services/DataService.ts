import { Card } from '../types/card';
import { Category } from '../types/category';
import { ApiResponse, Pagination } from '../types/api';
import { FinderUIConfig } from '../types/FeedUIConfig';
import { AdsConfig, ServeAdResponse, ServedAd } from '../types/ad';
import { Location } from '../types/location';
import { preconnectVideoOrigins } from '../utils/preconnect';
import type { RecommendationInteraction } from '../utils/recommendations';

/**
 * DefaultDataService - Default implementation
 */
/** Sent to /queue so the recommendation engine can join requests with Finder events and earlier visits. */
export interface VisitorIdentity {
  /** Per page load; the same ID as in Finder interaction events. */
  sessionId?: string;
  /** Persistent per site (localStorage). */
  visitorId?: string;
}

export class DataService {
  /**
   * @param previewToken Optional signed token (issued by the Creator API) marking requests
   * as previews, so they aren't charged as Finder views.
   */
  constructor(private readonly previewToken?: string) {}

  /** Whether requests carry a signed preview token (previews aren't billed). */
  get hasPreviewToken(): boolean {
    return Boolean(this.previewToken);
  }

  /**
   * Map raw API finder config to FinderUIConfig
   */
  private mapFinder(finder: any): any {
    if (!finder) return finder;

    const card = finder.card;
    if (!card) return finder;

    return {
      ...finder,
      card: {
        ...card,
        description: card.description
          ? {
              enabled: card.description.enabled ?? true,
              textSize: card.description.textSize,
              ...(card.description.containerWidth !== undefined ? { containerWidth: card.description.containerWidth } : {}),
            }
          : undefined,
      },
    };
  }

  /**
   * Map raw API card items to Card types
   */
  private mapCards(items: any[]): Card[] {
    const cards: Card[] = items.map((card: any) => {
      if (card.type === 'image') {
        const { image, ...rest } = card;
        return {
          ...rest,
          imageUrl: image || card.imageUrl || '',
        };
      } else if (card.type === 'article') {
        const { image, ...rest } = card;
        return {
          ...rest,
          imageUrl: image || card.imageUrl || '',
        };
      } else if (card.type === 'video') {
        const { video, ...rest } = card;
        return {
          ...rest,
          videoUrl: video || card.videoUrl || '',
        };
      }
      return card;
    });
    // Warm up the video CDN connection while React renders the feed
    preconnectVideoOrigins(cards);
    return cards;
  }

  /**
   * Fetch a single ad to serve for the given campaign
   */
  async serveAd(finderId: string, backendUrl: string, campaignId: string): Promise<ServedAd | null | 'limit_reached'> {
    try {
      const url = `${backendUrl}/api/finders/${finderId}/campaigns/${campaignId}/serve`;
      const response = await fetch(url);
      if (response.status === 403) {
        return 'limit_reached';
      }
      if (!response.ok) {
        throw new Error(`API returned status: ${response.status}`);
      }
      const data: ServeAdResponse = await response.json();
      // Default to "internal" for backward compatibility with backends not yet sending `type`
      const type = data.type || 'internal';
      if (type === 'external') {
        if (!data.externalSnippet) return null;
        return {
          type: 'external',
          externalSnippet: data.externalSnippet,
          reloadScriptsPerCard: data.reloadScriptsPerCard === true,
        };
      }
      if (!data.ad) return null;
      return { type: 'internal', ...data.ad };
    } catch (error) {
      console.error(`Error fetching ad for campaign ${campaignId}:`, error);
      return null;
    }
  }

  /**
   * Send a campaign tracking event (impression or click)
   */
  async sendCampaignEvent(
    finderId: string,
    backendUrl: string,
    campaignId: string,
    event: 'impression' | 'click',
    adId: string,
  ): Promise<void> {
    try {
      const url = `${backendUrl}/api/finders/${finderId}/campaigns/${campaignId}/event`;
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, adId }),
      });
    } catch (error) {
      console.error(`Error sending campaign event "${event}" for ad ${adId}:`, error);
    }
  }

  /**
   * Load finder from API
   */
  async loadFinderFromApi(
    finderId: string,
    backendUrl: string,
    categoryIds?: string[],
    prompt?: string,
    identity?: VisitorIdentity,
  ): Promise<{
    finder: FinderUIConfig | null;
    cards: Card[];
    locations: Location[];
    categories: Category[];
    adsConfig: AdsConfig | null;
    /**
     * True when the recommendation engine ordered the cards for this visitor and the SDK
     * should re-rank as they swipe (false for the holdout group). Optional for custom data services.
     */
    recommendationEnabled?: boolean;
    /** True when the recommendation engine is on for the Finder, holdout group included. */
    recommendationActive?: boolean;
    /** Paging of the cards returned (null when unknown): more cards can be fetched when hasNextPage. */
    pagination?: Pagination | null;
  }> {
    try {
      const apiUrl = `${backendUrl}/api/finders/${finderId}/queue`;
      const body: Record<string, unknown> = { categories: categoryIds && categoryIds.length > 0 ? categoryIds : [], exclude: [] };
      if (prompt) body.prompt = prompt;
      if (identity?.sessionId) body.sessionId = identity.sessionId;
      if (identity?.visitorId) body.visitorId = identity.visitorId;
      if (this.previewToken) body.previewToken = this.previewToken;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`API returned status: ${response.status}`);
      }

      const apiData: ApiResponse = await response.json();

      return {
        finder: this.mapFinder(apiData.finder),
        cards: this.mapCards(apiData.cards.items),
        locations: apiData.cards.locations ?? [],
        categories: apiData.categories,
        adsConfig: apiData.adsConfig || null,
        recommendationEnabled: !!apiData.recommendation?.enabled && apiData.recommendation.variant !== 'holdout',
        recommendationActive: !!apiData.recommendation?.enabled,
        pagination: apiData.cards.pagination ?? null,
      };
    } catch (error) {
      console.error('Error loading finder from API:', error);
      return {
        finder: null,
        cards: [],
        locations: [],
        categories: [],
        adsConfig: null,
        recommendationEnabled: false,
        recommendationActive: false,
        pagination: null,
      };
    }
  }

  /**
   * Load cards filtered by categories from API. `visitor` is for Finders with the
   * recommendation engine on: the new feed is ranked for the same visitor (and stays in
   * the same holdout group) instead of starting from zero.
   */
  async loadCardsByCategories(
    finderId: string,
    backendUrl: string,
    categoryIds: string[],
    prompt?: string,
    visitor?: VisitorIdentity & { interactions?: RecommendationInteraction[] },
  ): Promise<{
    cards: Card[];
    locations: Location[];
    categories: Category[];
    pagination?: Pagination | null;
  }> {
    const apiUrl = `${backendUrl}/api/finders/${finderId}/queue`;
    const body: Record<string, unknown> = { categories: categoryIds, exclude: [] };
    if (prompt) body.prompt = prompt;
    if (visitor?.sessionId) body.sessionId = visitor.sessionId;
    if (visitor?.visitorId) body.visitorId = visitor.visitorId;
    if (visitor?.interactions?.length) body.interactions = visitor.interactions;
    if (this.previewToken) body.previewToken = this.previewToken;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`API returned status: ${response.status}`);
    }

    const apiData: ApiResponse = await response.json();

    return {
      cards: this.mapCards(apiData.cards.items),
      locations: apiData.cards.locations ?? [],
      categories: apiData.categories,
      pagination: apiData.cards.pagination ?? null,
    };
  }

  /**
   * Fetch a later page of the main feed, in the owner's order (Finders without the
   * recommendation engine, and prompt-filtered feeds). Same filter as the first page.
   */
  async loadFeedPage(
    finderId: string,
    backendUrl: string,
    params: { categoryIds: string[]; prompt?: string; page: number; limit: number },
  ): Promise<{ cards: Card[]; hasNextPage: boolean }> {
    const apiUrl = `${backendUrl}/api/finders/${finderId}/queue`;
    const body: Record<string, unknown> = { categories: params.categoryIds, exclude: [], page: params.page, limit: params.limit };
    if (params.prompt) body.prompt = params.prompt;
    if (this.previewToken) body.previewToken = this.previewToken;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`API returned status: ${response.status}`);
    }

    const apiData: ApiResponse = await response.json();
    return {
      cards: this.mapCards(apiData.cards.items),
      hasNextPage: !!apiData.cards.pagination?.hasNextPage,
    };
  }

  /**
   * Ask the recommendation engine for the visitor's next cards, given what they
   * swiped so far. Returns null when the Finder no longer uses recommendations
   * (the caller then keeps its current cards).
   */
  async fetchRecommendedCards(
    finderId: string,
    backendUrl: string,
    params: {
      interactions: RecommendationInteraction[];
      exclude: string[];
      limit: number;
      categoryIds?: string[];
      /** Feed slot (among regular cards) of the first returned card. */
      slotOffset?: number;
    } & VisitorIdentity,
  ): Promise<Card[] | null> {
    const apiUrl = `${backendUrl}/api/finders/${finderId}/queue`;
    const body: Record<string, unknown> = {
      categories: params.categoryIds ?? [],
      exclude: params.exclude,
      interactions: params.interactions,
      limit: params.limit,
    };
    if (params.slotOffset !== undefined) body.slotOffset = params.slotOffset;
    if (params.sessionId) body.sessionId = params.sessionId;
    if (params.visitorId) body.visitorId = params.visitorId;
    if (this.previewToken) body.previewToken = this.previewToken;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`API returned status: ${response.status}`);
    }

    const apiData: ApiResponse = await response.json();
    if (!apiData.recommendation?.enabled) return null;
    return this.mapCards(apiData.cards.items);
  }

  /**
   * Fetch a single, optionally prompt-filtered page of cards from the /queue endpoint.
   * Used by the Search view's paginated, lazily-loaded results list.
   */
  async searchCards(
    finderId: string,
    backendUrl: string,
    prompt: string,
    page: number,
    pageLimit: number,
  ): Promise<{ cards: Card[]; locations: Location[]; pagination: Pagination }> {
    const apiUrl = `${backendUrl}/api/finders/${finderId}/queue`;
    const body: Record<string, unknown> = { categories: [], exclude: [], page, pageLimit };
    if (prompt) body.prompt = prompt;
      if (this.previewToken) body.previewToken = this.previewToken;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`API returned status: ${response.status}`);
    }

    const apiData: ApiResponse = await response.json();

    return {
      cards: this.mapCards(apiData.cards.items),
      locations: apiData.cards.locations ?? [],
      pagination: apiData.cards.pagination,
    };
  }
}
