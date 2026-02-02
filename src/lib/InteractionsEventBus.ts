import { Card } from './types';

export interface CardChangedEventDetail {
  currentCard: Card;
  currentCardIndex: number;
  cards: Card[];
}

export class CardChangedEvent extends CustomEvent<CardChangedEventDetail> {
  constructor(detail: CardChangedEventDetail) {
    super('card-changed', {
      detail,
      bubbles: true,
      cancelable: false
    });
  }
}

export class InteractionsEventBus extends EventTarget {
  public dispatchCardChanged(detail: CardChangedEventDetail): void {
    const event = new CardChangedEvent(detail);
    this.dispatchEvent(event);
  }

  /**
   * Add event listener for card-removed events with proper typing
   */
  public onCardChanged(
    listener: (event: CardChangedEvent) => void,
    options?: AddEventListenerOptions
  ): void {
    this.addEventListener('card-changed', listener as EventListener, options);
  }
}
