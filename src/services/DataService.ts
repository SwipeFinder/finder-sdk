import { Card } from '../types/card';
import { Category } from '../types/category';
import { ApiResponse } from '../types/api';
import { FinderUIConfig } from '../types/FeedUIConfig';

/**
 * DefaultDataService - Default implementation
 */
export class DataService {
  /**
   * Map raw API card items to Card types
   */
  private mapCards(items: any[]): Card[] {
    return items.map((card: any) => {
      if (card.type === 'image') {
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
  }

  /**
   * Load finder from API
   */
  async loadFinderFromApi(finderId: string, backendUrl: string, categoryIds?: string[]): Promise<{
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
        body: JSON.stringify({ categories: categoryIds && categoryIds.length > 0 ? categoryIds : [], exclude: [] })
      });

      if (!response.ok) {
        throw new Error(`API returned status: ${response.status}`);
      }

      const apiData: ApiResponse = await response.json();

      return {
        finder: apiData.finder,
        cards: this.mapCards(apiData.cards.items),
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

  /**
   * Load cards filtered by categories from API
   */
  async loadCardsByCategories(finderId: string, backendUrl: string, categoryIds: string[]): Promise<{
    cards: Card[];
    categories: Category[];
  }> {
    const apiUrl = `${backendUrl}/api/finders/${finderId}/queue`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ categories: categoryIds, exclude: [] })
    });

    if (!response.ok) {
      throw new Error(`API returned status: ${response.status}`);
    }

    const apiData: ApiResponse = await response.json();

    return {
      cards: this.mapCards(apiData.cards.items),
      categories: apiData.categories,
    };
  }
}
