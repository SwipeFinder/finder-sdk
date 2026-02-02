import { monitorManager } from '../../monitorManager';
import './styles.css';

export interface CardListOptions {
  clickable?: boolean;
  padding?: string;
  cardStyle?: 'summary' | 'drawer';
}

export class CardList {
  /**
   * Renders a list of cards with optional click handling
   */
  public static render(cards: any[], options: CardListOptions = {}): string {
    const { clickable = false, padding = '20px', cardStyle = 'summary' } = options;

    const cardsHtml = cards.map(item => {
      // Handle different data structures - sometimes card is direct, sometimes nested
      const card = item.card || item;

      // Skip if card doesn't exist
      if (!card) {
        return '';
      }

      const imageUrl = card.type === 'image' ? card.image : card.summaryImage ?? card.videoThumbnail;
      const cardClass = cardStyle === 'summary' ? 'summary-card-item' : 'drawer-card-item';
      const clickableClass = clickable ? ' clickable' : '';

      return `
        <div class="${cardClass}${clickableClass}" 
             data-card-id="${card.id || ''}"
             data-card-url="${card.url || ''}"
             data-card-position="${card.position || ''}">
          ${imageUrl ? `
            <img src="${imageUrl}" 
                 class="card-item__image"
                 alt="Card image" />
          ` : `
            <div class="card-item__placeholder">No image</div>
          `}
          <div class="card-item__content">
            <h4 class="card-item__title">
              ${card.title || 'Untitled'}
            </h4>
            ${card.price ? `
              <p class="card-item__price">
                ${card.price} ${card.currency || ''}
              </p>
            ` : ''}
          </div>
        </div>
      `;
    }).filter(html => html !== '').join(''); // Filter out empty strings

    const containerClass = padding === '0' ? 'card-list-container--no-padding' : 'card-list-container';
    const paddingStyle = padding !== '20px' && padding !== '0' ? ` style="padding: ${padding};"` : '';

    return `
      <div class="${containerClass}"${paddingStyle}>
        ${cardsHtml}
      </div>
    `;
  }

  /**
   * Adds click event listeners to card elements in a container
   */
  public static addClickHandlers(container: HTMLElement): void {
    const cardElements = container.querySelectorAll('.summary-card-item, .drawer-card-item');

    cardElements.forEach(cardElement => {
      cardElement.addEventListener('click', (event) => {
        const target = event.currentTarget as HTMLElement;
        const cardId = target.dataset.cardId;
        const cardUrl = target.dataset.cardUrl;
        const cardPosition = target.dataset.cardPosition ? parseInt(target.dataset.cardPosition) : undefined;

        CardList.handleCardClick(cardId, cardUrl, cardPosition);
      });
    });
  }

  /**
   * Handles card click events
   */
  private static handleCardClick(cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined): void {
    // Send monitoring event before potentially opening link
    if (cardId) {
      monitorManager.sendClickEvent(cardId);
    }

    if (cardPosition && window[`clickTag${cardPosition}`]) {
      window.open(window[`clickTag${cardPosition}`], '_blank');
    } else if (cardUrl) {
      window.open(cardUrl, '_blank');
    }
  }
}
