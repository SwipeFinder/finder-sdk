import React, { createContext, useContext, useState, useCallback, ReactNode, useRef, useEffect } from 'react';
import { Card, AdCard } from '../types/card';
import { Category } from '../types/category';
import { Location } from '../types/location';
import { Pagination } from '../types/api';
import { FinderUIConfig } from '../types/FeedUIConfig';
import { DataService } from '../services/DataService';
import { AdsConfig, ServedAd } from '../types/ad';
import { hasNoCards, type RecommendationInteraction } from '../utils/recommendations';
import { persistVisitorId } from '../utils/visitorId';

function injectAdsIntoCards(regularCards: Card[], adsConfig: AdsConfig | null): Card[] {
  if (!adsConfig?.adsEnabled || adsConfig.adsInterval < 2 || adsConfig.campaignIds.length === 0) {
    return regularCards;
  }

  const result: Card[] = [];
  let regularIndex = 0;
  let adSlotIndex = 0;
  let totalPosition = 0;

  while (regularIndex < regularCards.length) {
    totalPosition++;
    if (totalPosition % adsConfig.adsInterval === 0) {
      const campaignId = adsConfig.campaignIds[Math.floor(Math.random() * adsConfig.campaignIds.length)];
      const placeholder: AdCard = { id: `ad_slot_${adSlotIndex++}`, type: 'ad', campaignId };
      result.push(placeholder);
    } else {
      result.push(regularCards[regularIndex]);
      regularIndex++;
    }
  }

  return result;
}

interface DataContextType {
  // State
  cards: Card[];
  /** Geographic locations associated with the cards */
  locations: Location[];
  finder: FinderUIConfig | null;
  categories: Category[];
  loading: boolean;
  error: string | null;
  isInitiallyLoaded: boolean;
  /** Finder identifier (used e.g. for namespacing local storage) */
  finderId: string | null;
  /** Whether preset category IDs were provided via SDK options */
  hasPresetCategories: boolean;
  // Actions
  setCards: (cards: Card[]) => void;
  setFinder: (finder: FinderUIConfig | null) => void;
  setCategories: (categories: Category[]) => void;
  loadFinder: () => Promise<void>;
  /** `interactions`: the visitor's swipes so far, used when the recommendation engine ranks the feed */
  loadCardsByCategories: (
    categoryIds: string[],
    prompt?: string,
    interactions?: RecommendationInteraction[],
  ) => Promise<void>;
  /** Fetch a single, optionally prompt-filtered page of cards for the Search view */
  searchCards: (
    prompt: string,
    page: number,
    pageLimit: number
  ) => Promise<{ cards: Card[]; locations: Location[]; pagination: Pagination | null }>;
  /** Fetch ad data for a campaign — call only when the ad slot is about to be displayed */
  serveAd: (campaignId: string) => Promise<ServedAd | null | 'limit_reached'>;
  /** Send a campaign tracking event — impression or click */
  sendCampaignEvent: (campaignId: string, event: 'impression' | 'click', adId: string) => Promise<void>;
  /** Whether the backend orders this Finder's cards with the recommendation engine */
  recommendationEnabled: boolean;
  /** Ads configuration of the loaded Finder (null when ads are off or disabled in the SDK) */
  getAdsConfig: () => AdsConfig | null;
  /**
   * Ask the recommendation engine for the visitor's next cards. Resolves to null when
   * nothing should change (engine off, request failed); never touches `cards`.
   */
  fetchRecommendedCards: (params: {
    interactions: RecommendationInteraction[];
    exclude: string[];
    limit: number;
    categoryIds?: string[];
  }) => Promise<Card[] | null>;
  /**
   * The main feed as last loaded: whether the backend has more cards than it sent,
   * and how many in all. `version` changes whenever the feed is loaded again.
   */
  feedInfo: FeedInfo;
  /**
   * Fetch the next cards of the main feed, to append before the visitor reaches the end.
   * With the recommendation engine on: ranked for the visitor, skipping `exclude`.
   * Otherwise: page `page` in the owner's order. Null when nothing can be fetched.
   */
  fetchMoreCards: (params: {
    exclude: string[];
    interactions: RecommendationInteraction[];
    page: number;
    limit: number;
  }) => Promise<{ cards: Card[]; hasMore: boolean } | null>;
}

export interface FeedInfo {
  version: number;
  hasMore: boolean;
  /** All cards matching the feed's filter, null when unknown. */
  totalCards: number | null;
  categoryIds: string[];
  prompt?: string;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

interface DataProviderProps {
  children: ReactNode;
  dataService: DataService;
  finderId?: string | null;
  backendUrl?: string;
  /** Preset category IDs to force-filter cards from the API */
  presetCategoryIds?: string[];
  initialCards?: Card[];
  initialFinder?: FinderUIConfig | null;
  initialCategories?: Category[];
  /** If true, ad slots are never injected and the /serve endpoint is never called. Defaults to false. */
  disableAds?: boolean;
  /** Page-load session ID (shared with Finder events) and persistent visitor ID, sent to the recommendation engine. */
  sessionId?: string;
  visitorId?: string;
}

export const DataProvider: React.FC<DataProviderProps> = ({ 
  children,
  dataService,
  finderId,
  backendUrl,
  presetCategoryIds,
  initialCards = [],
  initialFinder = null,
  initialCategories = [],
  disableAds = false,
  sessionId,
  visitorId,
}) => {
  const hasPresetCategories = Array.isArray(presetCategoryIds) && presetCategoryIds.length > 0;
  const isInitiallyLoaded = useRef<boolean>(false);
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [locations, setLocations] = useState<Location[]>([]);
  const [finder, setFinder] = useState<FinderUIConfig | null>(initialFinder);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Store adsConfig in a ref so loadCardsByCategories can access latest value
  const adsConfigRef = useRef<AdsConfig | null>(null);
  const [recommendationEnabled, setRecommendationEnabled] = useState(false);
  // The engine is on for this Finder (holdout group too): later cards then come from it.
  const recommendationActiveRef = useRef(false);
  const [feedInfo, setFeedInfo] = useState<FeedInfo>({ version: 0, hasMore: false, totalCards: null, categoryIds: [] });
  const feedInfoRef = useRef(feedInfo);
  const updateFeedInfo = useCallback((pagination: Pagination | null | undefined, categoryIds: string[], prompt?: string) => {
    const next: FeedInfo = {
      version: feedInfoRef.current.version + 1,
      hasMore: !!pagination?.hasNextPage,
      totalCards: pagination ? pagination.totalCards : null,
      categoryIds,
      prompt,
    };
    feedInfoRef.current = next;
    setFeedInfo(next);
  }, []);

  /**
   * Fetch ad data for the given campaign — call only when the ad slot is about to be displayed.
   * Calling this endpoint automatically increments the impression counter.
   */
  const serveAd = useCallback(async (campaignId: string): Promise<ServedAd | null | 'limit_reached'> => {
    if (disableAds) return null;
    if (!finderId || !backendUrl) return null;
    return dataService.serveAd(finderId, backendUrl, campaignId);
  }, [disableAds, dataService, finderId, backendUrl]);

  const sendCampaignEvent = useCallback(async (
    campaignId: string,
    event: 'impression' | 'click',
    adId: string,
  ): Promise<void> => {
    if (!finderId || !backendUrl) return;
    return dataService.sendCampaignEvent(finderId, backendUrl, campaignId, event, adId);
  }, [dataService, finderId, backendUrl]);

  /**
   * Load finder from API
   */
  const loadFinder = useCallback(async (): Promise<void> => {
    if (!finderId || !backendUrl) {
      setError('finderId and backendUrl are required to load finder');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await dataService.loadFinderFromApi(finderId, backendUrl, presetCategoryIds, undefined, { sessionId, visitorId });
      setFinder(result.finder);
      setCategories(result.categories);
      setLocations(result.locations);
      adsConfigRef.current = result.adsConfig;
      setRecommendationEnabled(!!result.recommendationEnabled);
      recommendationActiveRef.current = !!(result.recommendationActive ?? result.recommendationEnabled);
      updateFeedInfo(result.pagination, presetCategoryIds ?? []);
      // Keep the visitor ID for later visits only where the engine uses it (holdout too,
      // so the visitor stays in the same group). Other Finders store nothing.
      if ((result.recommendationActive ?? result.recommendationEnabled) && visitorId) persistVisitorId(visitorId);
      setCards(injectAdsIntoCards(result.cards, disableAds ? null : result.adsConfig));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load finder';
      setError(errorMessage);
      console.error('Error loading finder:', err);
    } finally {
      setLoading(false);
      isInitiallyLoaded.current = true;
    }
  }, [dataService, finderId, backendUrl, presetCategoryIds, disableAds, sessionId, visitorId, updateFeedInfo]);

  useEffect(() => {
    loadFinder();
  }, [loadFinder]);

  /**
   * Load cards filtered by categories from API
   */
  const loadCardsByCategories = useCallback(async (
    categoryIds: string[],
    prompt?: string,
    interactions: RecommendationInteraction[] = [],
  ): Promise<void> => {
    if (!finderId || !backendUrl) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const load = (sent: RecommendationInteraction[]) => dataService.loadCardsByCategories(
        finderId,
        backendUrl,
        categoryIds,
        prompt,
        recommendationActiveRef.current ? { sessionId, visitorId, interactions: sent } : undefined,
      );
      // The holdout group keeps the feed as it is without the engine.
      const sent = recommendationEnabled && !prompt ? interactions : [];
      let result = await load(sent);
      // The engine leaves out swiped cards. If the visitor swiped every card of this
      // category, show them again rather than an empty feed.
      if (sent.length > 0 && hasNoCards(result.cards)) result = await load([]);
      setCards(injectAdsIntoCards(result.cards, disableAds ? null : adsConfigRef.current));
      setCategories(result.categories);
      setLocations(result.locations);
      updateFeedInfo(result.pagination, categoryIds, prompt);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load cards';
      setError(errorMessage);
      console.error('Error loading cards by categories:', err);
    } finally {
      setLoading(false);
    }
  }, [dataService, finderId, backendUrl, disableAds, updateFeedInfo, recommendationEnabled, sessionId, visitorId]);

  /**
   * Fetch a single, optionally prompt-filtered page of cards from the /queue endpoint.
   * Used by the Search view; unlike loadCardsByCategories, it never mutates the
   * main feed's `cards` state, so browsing search results doesn't disturb the feed.
   */
  const searchCards = useCallback(async (
    prompt: string,
    page: number,
    pageLimit: number,
  ): Promise<{ cards: Card[]; locations: Location[]; pagination: Pagination | null }> => {
    if (!finderId || !backendUrl) {
      return { cards: [], locations: [], pagination: null };
    }

    try {
      return await dataService.searchCards(finderId, backendUrl, prompt, page, pageLimit);
    } catch (err) {
      console.error('Error searching cards:', err);
      return { cards: [], locations: [], pagination: null };
    }
  }, [dataService, finderId, backendUrl]);

  const getAdsConfig = useCallback(
    (): AdsConfig | null => (disableAds ? null : adsConfigRef.current),
    [disableAds],
  );

  const fetchRecommendedCards = useCallback(async (params: {
    interactions: RecommendationInteraction[];
    exclude: string[];
    limit: number;
    categoryIds?: string[];
  }): Promise<Card[] | null> => {
    if (!finderId || !backendUrl || params.limit <= 0) return null;
    try {
      return await dataService.fetchRecommendedCards(finderId, backendUrl, {
        ...params,
        // Follow-ups must use the same filter as the feed they continue.
        categoryIds: params.categoryIds?.length ? params.categoryIds : presetCategoryIds,
        // The excluded cards are the regular cards before the replaced part.
        slotOffset: params.exclude.length,
        sessionId,
        visitorId,
      });
    } catch (err) {
      console.warn('Failed to fetch recommended cards:', err);
      return null;
    }
  }, [dataService, finderId, backendUrl, presetCategoryIds, sessionId, visitorId]);

  const fetchMoreCards = useCallback(async (params: {
    exclude: string[];
    interactions: RecommendationInteraction[];
    page: number;
    limit: number;
  }): Promise<{ cards: Card[]; hasMore: boolean } | null> => {
    if (!finderId || !backendUrl || params.limit <= 0) return null;
    const feed = feedInfoRef.current;
    try {
      // The engine ranks the rest of the Finder for this visitor; it has no pages,
      // so already shown or queued cards are excluded instead.
      if (recommendationActiveRef.current && !feed.prompt) {
        const cards = await fetchRecommendedCards({
          interactions: params.interactions,
          exclude: params.exclude,
          limit: params.limit,
          categoryIds: feed.categoryIds,
        });
        if (!cards) return null;
        return { cards, hasMore: cards.length >= params.limit };
      }
      const result = await dataService.loadFeedPage(finderId, backendUrl, {
        categoryIds: feed.categoryIds.length ? feed.categoryIds : presetCategoryIds ?? [],
        prompt: feed.prompt,
        page: params.page,
        limit: params.limit,
      });
      return { cards: result.cards, hasMore: result.hasNextPage };
    } catch (err) {
      console.error('Error loading more cards:', err);
      return null;
    }
  }, [dataService, finderId, backendUrl, presetCategoryIds, fetchRecommendedCards]);

  const value: DataContextType = {
    cards,
    locations,
    finder,
    categories,
    loading,
    error,
    isInitiallyLoaded: isInitiallyLoaded.current,
    finderId: finderId ?? null,
    hasPresetCategories,
    setCards,
    setFinder,
    setCategories,
    loadFinder,
    loadCardsByCategories,
    searchCards,
    serveAd,
    sendCampaignEvent,
    recommendationEnabled,
    getAdsConfig,
    fetchRecommendedCards,
    feedInfo,
    fetchMoreCards,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

/**
 * Hook to access DataContext
 */
export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
