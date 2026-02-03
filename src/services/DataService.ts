import { Card, Creation, Category, ApiResponse } from '../lib/types';

/**
 * DataService - Service interface for data fetching
 * Pure service that handles API calls and data retrieval without state
 */
export interface DataService {
  /**
   * Load creative from API
   * @param creationId - ID of the creative to load
   */
  loadCreativeFromApi(creationId: string): Promise<{
    creative: Creation | null;
    cards: Card[];
    categories: Category[];
  }>;

  /**
   * Load creative from window globals
   */
  loadCreativeFromGlobals(): {
    creative: Creation | null;
    cards: Card[];
    categories: Category[];
  };
}

/**
 * DefaultDataService - Default implementation
 */
export class DefaultDataService implements DataService {
  /**
   * Get backend URL from window
   */
  private getBackendUrl(): string {
    if (typeof window === 'undefined') {
      throw new Error('window is not available');
    }
    if (!(window as any).SWIPEFINDER_BACKEND_URL) {
      throw new Error('SWIPEFINDER_BACKEND_URL is not set');
    }
    return (window as any).SWIPEFINDER_BACKEND_URL;
  }

  /**
   * Load creative from API
   */
  async loadCreativeFromApi(creationId: string): Promise<{
    creative: Creation | null;
    cards: Card[];
    categories: Category[];
  }> {
    try {
      const backendUrl = this.getBackendUrl();
      const apiUrl = `${backendUrl}/api/creatives/${creationId}/queue`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ categories: [], exclude: [] })
      });

      if (!response.ok) {
        throw new Error(`API returned status: ${response.status}`);
      }

      const apiData: ApiResponse = await response.json();

      return {
        creative: apiData.creative,
        cards: apiData.cards,
        categories: apiData.categories || [],
      };
    } catch (error) {
      console.error('Error loading creative from API:', error);
      return {
        creative: null,
        cards: [],
        categories: [],
      };
    }
  }

  /**
   * Load creative from window globals
   */
  loadCreativeFromGlobals(): {
    creative: Creation | null;
    cards: Card[];
    categories: Category[];
  } {
    try {
      if (typeof window === 'undefined') {
        return { creative: null, cards: [], categories: [] };
      }

      if (!window.SWIPEFINDER_CREATION || !window.SWIPEFINDER_CREATION_CARDS) {
        return { creative: null, cards: [], categories: [] };
      }

      const creative = typeof window.SWIPEFINDER_CREATION === 'string'
        ? JSON.parse(window.SWIPEFINDER_CREATION)
        : window.SWIPEFINDER_CREATION;

      const cards = typeof window.SWIPEFINDER_CREATION_CARDS === 'string'
        ? JSON.parse(window.SWIPEFINDER_CREATION_CARDS)
        : window.SWIPEFINDER_CREATION_CARDS;

      // Load categories from globals
      let categories: Category[] = [];
      if (window.SWIPEFINDER_CATEGORIES) {
        const categoriesData = typeof window.SWIPEFINDER_CATEGORIES === 'string'
          ? JSON.parse(window.SWIPEFINDER_CATEGORIES)
          : window.SWIPEFINDER_CATEGORIES;
        categories = categoriesData || [];
      }

      return { creative, cards, categories };
    } catch (error) {
      console.error('Error parsing data from globals:', error);
      return { creative: null, cards: [], categories: [] };
    }
  }
}
