import { Card } from '../types/card';
import { Category } from '../types/category';
import { ApiResponse } from '../types/api';
import { FinderUIConfig } from '../types/FeedUIConfig';

/**
 * DefaultDataService - Default implementation
 */
export class DataService {
  /**
   * Load finder from API
   */
  async loadFinderFromApi(finderId: string, backendUrl: string): Promise<{
    finder: FinderUIConfig | null;
    cards: Card[];
    categories: Category[];
  }> {
    try {
      const apiUrl = `${backendUrl}/api/finders/${finderId}/queue`;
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
        finder: apiData.finder,
        cards: apiData.cards.items,
        categories: apiData.categories,
      };
    } catch (error) {
      console.error('Error loading finder from API:', error);
      return {
        finder: null,
        cards: [],
        categories: [],
      };
    }
  }
}
