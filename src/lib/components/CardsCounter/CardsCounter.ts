import { Creation } from '../../types';
import { InteractionsEventBus, CardChangedEvent } from '../../InteractionsEventBus';
import { updateCssVariableProperty } from '../../../helpers/update-css-variable-property';

export class CardsCounter {
    private creation: Creation;
    private container: HTMLElement;
    private counterElement: HTMLElement | null = null;
    private totalCards: number = 0;
    private currentCardIndex: number = 0;
    private interactionsEventBus: InteractionsEventBus;
    private cardChangedListener: ((event: CardChangedEvent) => void) | null = null;

    constructor(creation: Creation, container: HTMLElement, interactionsEventBus: InteractionsEventBus) {
        this.creation = creation;
        this.container = container;
        this.interactionsEventBus = interactionsEventBus;
        this.setupEventListeners();
        this.render();
        this.updateConfig(this.creation);
    }

    private setupEventListeners(): void {
        this.cardChangedListener = (event: CardChangedEvent) => {
            const { currentCardIndex, cards } = event.detail;
            this.totalCards = cards.length;
            this.currentCardIndex = currentCardIndex;

            if (!this.creation.enableCardsCounter) {
                return;
            }

            this.updateCounterText();
        };

        this.interactionsEventBus.onCardChanged(this.cardChangedListener);
    }

    private render(): void {
        if (this.counterElement) {
            console.warn('Cards counter already exists');
            return;
        }

        this.counterElement = document.createElement('div');
        this.counterElement.className = 'cards-counter';
        this.container.appendChild(this.counterElement);
        console.log('Cards counter rendered');
    }



    private setPosition(): void {
        updateCssVariableProperty('--cards-counter-position', this.creation.cardsCounterPosition, 'px');
    }

    private setEnableCardsCounter(): void {
        updateCssVariableProperty('--enable-cards-counter', this.creation.enableCardsCounter ? 'block' : 'none');
    }

    private updateCounterText(): void {
        if (!this.counterElement || !this.creation.enableCardsCounter) {
            return;
        }

        const currentCardNumber = Math.min(this.currentCardIndex + 1, this.totalCards);
        const hasTemplate = this.creation.cardsCounterText.includes('{current}') ||
            this.creation.cardsCounterText.includes('{total}');

        if (hasTemplate) {
            this.counterElement.textContent = this.creation.cardsCounterText
                .replace(/{current}/g, currentCardNumber.toString())
                .replace(/{total}/g, this.totalCards.toString());
        } else {
            this.counterElement.textContent = `${this.creation.cardsCounterText} ${currentCardNumber} / ${this.totalCards}`;
        }
    }

    public updateConfig(creation: Creation): void {
        this.creation = creation;

        this.setPosition();
        this.setEnableCardsCounter();
        this.updateCounterText();
    }

    public remove(): void {
        if (this.cardChangedListener) {
            this.interactionsEventBus.removeEventListener('card-changed', this.cardChangedListener as EventListener);
            this.cardChangedListener = null;
        }

        if (this.counterElement) {
            this.counterElement.remove();
            this.counterElement = null;
        }
    }
}

