import { runAfterPageIsLoaded } from '../../helpers/run-after-page-is-loaded';
import { Card, Creation } from '../types';

/**
 * Klasa odpowiedzialna za renderowanie i obsługę kart typu image
 */
export class ImageCard {
  /**
   * Renderuje kartę typu image
   * @param card Dane karty
   * @param creation Konfiguracja kreacji
   * @returns Element DOM reprezentujący kartę
   */
  public static render(
    card: Card,
    creation: Creation | null,
  ): HTMLElement {
    const cardElement = document.createElement('div');
    cardElement.className = 'card';

    // Dodajemy identyfikator karty do elementu DOM
    if (card.id) {
      cardElement.id = card.id;
    }

    const imageUrl = card.image;
    if (imageUrl) {
      // Dodajemy obrazek
      const img = document.createElement('img');
      img.src = '';
      runAfterPageIsLoaded(() => {
        img.src = imageUrl;
      });
      img.alt = card.title || '';
      cardElement.appendChild(img);
    }

    // Dodajemy zawartość karty (tytuł, opis)
    ImageCard.addCardContent(cardElement, card, creation);

    // Dodajemy teksty kierunków
    ImageCard.addDirectionTexts(cardElement, creation);

    return cardElement;
  }

  /**
   * Dodaje zawartość karty (tytuł, opis)
   */
  private static addCardContent(
    cardElement: HTMLElement,
    card: Card,
    creation: Creation | null
  ): void {
    // Dodajemy gradienty na podstawie ustawienia innerGradient
    ImageCard.addGradients(cardElement, creation);

    const cardContent = document.createElement('div');
    cardContent.className = 'card-content';

    const cardName = document.createElement('div');
    cardName.className = 'card-name';
    cardName.textContent = card.title || '';

    // Ustawiamy rozmiar czcionki i pozycję tytułu na podstawie parametrów z creation
    if (creation) {
      const titleSize = creation.cardTitleSize !== undefined ? creation.cardTitleSize : 22;
      const titlePosition = creation.cardTitlePosition !== undefined ? creation.cardTitlePosition : 10;
      cardName.style.fontSize = `${titleSize}px`;
      cardName.style.bottom = `${titlePosition}px`;
    }

    const cardBio = document.createElement('div');
    cardBio.className = 'card-bio';
    cardBio.textContent = '';

    cardContent.appendChild(cardName);
    cardContent.appendChild(cardBio);

    // Przycisk został przeniesiony do UIManager jako stały element

    cardElement.appendChild(cardContent);
  }

  /**
   * Dodaje odpowiednie gradienty na podstawie ustawienia innerGradient
   */
  private static addGradients(
    cardElement: HTMLElement,
    creation: Creation | null
  ): void {
    if (!creation || !creation.innerGradient) {
      return;
    }

    const gradientValue = creation.innerGradient.toLowerCase();

    // Dodaj gradient na dole
    if (gradientValue === 'bottom' || gradientValue === 'top-and-bottom') {
      const gradientBottom = document.createElement('div');
      gradientBottom.className = 'gradient-bottom';
      cardElement.appendChild(gradientBottom);
    }

    // Dodaj gradient na górze
    if (gradientValue === 'top' || gradientValue === 'top-and-bottom') {
      const gradientTop = document.createElement('div');
      gradientTop.className = 'gradient-top';
      cardElement.appendChild(gradientTop);
    }

    // Wartość 'none' nie dodaje żadnych gradientów
  }

  /**
   * Dodaje teksty kierunków do karty
   */
  private static addDirectionTexts(
    cardElement: HTMLElement,
    creation: Creation | null
  ): void {
    const directionTexts = [
      { className: 'right-text', label: (creation && creation.swipeOptions.right.label) || 'RIGHT' },
      { className: 'left-text', label: (creation && creation.swipeOptions.left.label) || 'LEFT' },
      { className: 'up-text', label: (creation && creation.swipeOptions.up.label) || 'UP' },
      { className: 'down-text', label: (creation && creation.swipeOptions.down.label) || 'DOWN' }
    ];

    directionTexts.forEach(item => {
      const textElement = document.createElement('div');
      textElement.className = item.className;
      textElement.textContent = item.label;
      textElement.style.opacity = '0';
      cardElement.appendChild(textElement);
    });
  }
}
