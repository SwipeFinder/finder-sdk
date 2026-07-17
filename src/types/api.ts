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
}
