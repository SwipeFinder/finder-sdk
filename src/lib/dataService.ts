import { Card, Config, ApiResponse, Creation, Category } from './types';

/**
 * Klasa odpowiedzialna za pobieranie danych z API i pliku konfiguracyjnego
 */
export class DataService {
  private creative: Creation | null = null;
  private cards: Card[] = [];
  private categories: Category[] = [];

  /**
   * Ładuje kreację reklamową z pliku konfiguracyjnego lub API
   */
  public async loadCreative(): Promise<void> {
    try {
      // Najpierw sprawdzamy, czy w URL jest parametr z ID kreacji
      const urlParams = new URLSearchParams(window.location.search);
      const creationId = urlParams.get('creative');

      if (creationId) {
        await this.loadCreativeFromApi(creationId);
      } else if (window.SWIPEFINDER_CREATION && window.SWIPEFINDER_CREATION_CARDS) {
        // Pobieranie danych z globalnych zmiennych
        try {
          this.creative = typeof window.SWIPEFINDER_CREATION === 'string'
            ? JSON.parse(window.SWIPEFINDER_CREATION)
            : window.SWIPEFINDER_CREATION;

          const cardsData = typeof window.SWIPEFINDER_CREATION_CARDS === 'string'
            ? JSON.parse(window.SWIPEFINDER_CREATION_CARDS)
            : window.SWIPEFINDER_CREATION_CARDS;

          this.cards = cardsData.map((card: Card) => {
            // Konwersja kart typu "product" do formatu używanego przez aplikację
            if (card.type === "product") {
              return {
                name: card.title,
                image: card.image && card.image.length > 0 ? card.image[0] : '',
                bio: card.price ? `${card.price} ${card.currency || ''}` : '',
                // Zachowujemy oryginalne pola
                ...card
              };
            }
            return card;
          });

          // Pobieranie kategorii z globalnych zmiennych
          if (window.SWIPEFINDER_CATEGORIES) {
            const categoriesData = typeof window.SWIPEFINDER_CATEGORIES === 'string'
              ? JSON.parse(window.SWIPEFINDER_CATEGORIES)
              : window.SWIPEFINDER_CATEGORIES;
            this.categories = categoriesData || [];
          }
        } catch (error) {
          console.error('Błąd podczas parsowania danych z globalnych zmiennych:', error);
          this.creative = null;
          this.cards = [];
          this.categories = [];
        }
      }
    } catch (error) {
      console.error('Błąd podczas wczytywania konfiguracji kreacji:', error);
      // Awaryjnie użyjemy pustej tablicy kart i null dla kreacji
      this.cards = [];
      this.creative = null;
      this.categories = [];
    }
  }

  /**
   * Pobiera kreację reklamową z API
   */
  private async loadCreativeFromApi(id: string): Promise<void> {
    try {
      const apiUrl = `${window.SWIPEFINDER_BACKEND_URL}/api/creatives/${id}/queue`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({categories:[],exclude:[]})
      });

      if (!response.ok) {
        throw new Error(`API returned status: ${response.status}`);
      }

      const apiData: ApiResponse = await response.json();

      // Zapisujemy dane kreacji
      this.creative = apiData.creative;

      // Zapisujemy kategorie z API
      this.categories = apiData.categories || [];

      // Konwertujemy karty z API do formatu używanego przez aplikację
      this.cards = apiData.cards.map(card => {
        // Konwersja kart typu "product" do formatu używanego przez aplikację
        if (card.type === "product") {
          return {
            name: card.title,
            image: card.image && card.image.length > 0 ? card.image[0] : '',
            bio: card.price ? `${card.price} ${card.currency || ''}` : '',
            // Zachowujemy oryginalne pola
            ...card
          };
        }
        return card;
      });
    } catch (error) {
      console.error('Błąd podczas pobierania kreacji z API:', error);
      // W przypadku błędu używamy pustej tablicy kart i null dla kreacji
      this.cards = [];
      this.creative = null;
      this.categories = [];
    }
  }

  /**
   * Zwraca zapisane karty
   */
  public getCards(): Card[] {
    return this.cards;
  }

  /**
   * Zwraca zapisaną kreację
   */
  public getCreative(): Creation | null {
    return this.creative;
  }

  /**
   * Zwraca zapisaną kategorię
   */
  public getCategories(): Category[] {
    return this.categories;
  }
}
