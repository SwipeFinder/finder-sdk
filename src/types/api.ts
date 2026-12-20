import { FinderUIConfig } from './FeedUIConfig';
import { Card } from './card';
import { Category } from './category';
import { AdsConfig } from './ad';
import { Location } from './location';

/**
 * Pagination information
 */
export interface Pagination {
  /** Current page number */
  currentPage: number;
  /** Page limit (items per page) */
  pageLimit: number;
  /** Total number of cards */
  totalCards: number;
  /** Total number of pages */
  totalPages: number;
  /** Whether there is a next page */
  hasNextPage: boolean;
  /** Whether there is a previous page */
  hasPrevPage: boolean;
}

/**
 * Cards response structure
 */
export interface CardsResponse {
  /** Array of card items */
  items: Card[];
  /** Pagination information */
  pagination: Pagination;
  /** Geographic locations associated with the cards */
  locations?: Location[];
}

/**
 * API response structure
 */
export interface ApiResponse {
  /** Finder configuration */
  finder: FinderUIConfig;
  /** Cards response with items and pagination */
  cards: CardsResponse;
  /** Categories array */
  categories: Category[];
  /** Ads configuration */
  adsConfig?: AdsConfig;
  /**
   * Present when the recommendation engine ordered the cards for this visitor.
   * The SDK then re-asks for the upcoming cards as the visitor swipes.
   */
  recommendation?: RecommendationInfo;
}

/** Recommendation engine state returned by the /queue endpoint. */
export interface RecommendationInfo {
  enabled: boolean;
  /** 0 = no usable swipes yet (cold start), towards 1 = visitor taste well established. */
  confidence?: number;
  /** 'holdout': control group that gets the owner's order; the SDK doesn't re-rank for it. */
  variant?: 'ranked' | 'holdout';
  requestId?: string;
}
