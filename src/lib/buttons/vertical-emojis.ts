import { CardManager } from '../cardManager';
import { Creation, SwipeOptions } from '../types';
import { VerticalCtaTooltip } from '../components/VerticalCtaTooltip/VerticalCtaTooltip';
import { InteractionsEventBus } from '../InteractionsEventBus';
import {VideoCard} from "../cards/video-card";

export interface VerticalEmojisButtonsConfig {
  containerId?: string;
  buttonClass?: string;
  containerClass?: string;
  labelClass?: string;
  buttons: {
    id: string;
    action: 'like' | 'dislike' | 'maybe' | 'seen';
    label: string;
    icon: string;
    altText: string;
  }[];
  tooltipText?: string;
  tooltipTextColor?: string;
  tooltipTextSize?: number;
  tooltipBackgroundColor?: string;
  tooltipKeep?: boolean; // Jeśli true, nie ukrywaj tooltipa po pierwszym swipe
  verticalPosition?: number;
  horizontalPosition?: number;
}

export class VerticalEmojisButtons {
  private container: HTMLElement;
  private buttonElements: { [key: string]: HTMLElement } = {};
  private cardManager: CardManager;
  private config: VerticalEmojisButtonsConfig;
  public verticalCtaTooltip: VerticalCtaTooltip;

  constructor(cardManager: CardManager, config: VerticalEmojisButtonsConfig, interactionsEventBus: InteractionsEventBus, creation?: Creation) {
    this.cardManager = cardManager;
    this.config = config;

    const containerId = config.containerId || 'buttons';
    const containerEl = document.getElementById(containerId);

    if (!containerEl) {
      throw new Error(`Container element with id "${containerId}" not found`);
    }

    this.container = containerEl;

    // Initialize CTA tooltip
    this.verticalCtaTooltip = new VerticalCtaTooltip(this.container, interactionsEventBus, creation);

    // Domyślnie ukryj przyciski przy inicjalizacji
    this.hideButtons();
  }


  public render(): void {
    // Usunięcie istniejących przycisków, jeśli istnieją
    this.container.innerHTML = '';

    // Dodanie klasy kontenera, jeśli zdefiniowana
    if (this.config.containerClass) {
      this.container.classList.add(this.config.containerClass);
    }

    // Tryb kontrastowy dla kontenera - zawsze włączony
    this.container.classList.add('contrast-mode');

    // Aplikacja pozycjonowania z konfiguracji
    this.applyPositioning();

    // Renderowanie tooltipa CTA, jeśli istnieje
    if (this.config.tooltipText && this.config.tooltipText.trim().length > 0) {
      this.verticalCtaTooltip.render();
    }

    // Renderowanie przycisków
    this.config.buttons.forEach(button => {
      const buttonContainer = document.createElement('div');
      buttonContainer.classList.add('button-container');

      // Tworzenie przycisku
      const buttonEl = document.createElement('div');
      buttonEl.id = button.id;
      buttonEl.classList.add('button');
      buttonEl.classList.add(`${button.action}-btn`);
      if (this.config.buttonClass) {
        buttonEl.classList.add(this.config.buttonClass);
      }

      // Dodanie klas dla trybu kontrastowego - zawsze włączone
      buttonEl.classList.add('contrast-mode-button');
      buttonEl.classList.add(`contrast-mode-${button.action}`);

      // Dodanie ikony
      const iconImg = document.createElement('img');
      iconImg.src = button.icon;
      iconImg.alt = button.altText;
      iconImg.classList.add('emoji-icon');
      buttonEl.appendChild(iconImg);

      // Dodanie etykiety
      const labelEl = document.createElement('span');
      labelEl.classList.add('button-label');
      if (this.config.labelClass) {
        labelEl.classList.add(this.config.labelClass);
      }
      // Dodanie klasy dla trybu kontrastowego dla etykiety - zawsze włączone
      labelEl.classList.add('contrast-mode-label');
      labelEl.textContent = button.label;

      // Dodanie elementów do kontenera
      buttonContainer.appendChild(buttonEl);
      buttonContainer.appendChild(labelEl);
      this.container.appendChild(buttonContainer);

      // Zachowanie referencji do przycisku
      this.buttonElements[button.id] = buttonEl;
    });
  }

  /**
   * Aktualizuje etykiety przycisków na podstawie nowej konfiguracji
   */
  public updateButtonLabels(newLabels: any): void {
    this.config.buttons.forEach(button => {
      // Sprawdzamy czy mamy nową etykietę dla tego przycisku
      let newLabel = '';

      switch (button.action) {
        case 'like':
          newLabel = (newLabels.right && newLabels.right.label) || button.label;
          break;
        case 'dislike':
          newLabel = (newLabels.left && newLabels.left.label) || button.label;
          break;
        case 'maybe':
          newLabel = (newLabels.up && newLabels.up.label) || button.label;
          break;
        case 'seen':
          newLabel = (newLabels.down && newLabels.down.label) || button.label;
          break;
      }

      // Aktualizujemy etykietę w konfiguracji
      button.label = newLabel;

      // Znajdź element etykiety w DOM i zaktualizuj jego tekst
      const buttonEl = this.buttonElements[button.id];
      if (buttonEl) {
        const buttonContainer = buttonEl.closest('.button-container');
        if (buttonContainer) {
          const labelEl = buttonContainer.querySelector('.button-label') as HTMLElement;
          if (labelEl) {
            labelEl.textContent = newLabel;
          }
        }
      }
    });
  }

  public setupEventListeners(swipeOptions: SwipeOptions): void {
    this.config.buttons.forEach(button => {
      const buttonEl = this.buttonElements[button.id];
      if (!buttonEl) return;

      buttonEl.addEventListener('click', () => {

        // Zapobiegamy wielokrotnemu kliknięciu podczas animacji
        if (swipeOptions.isAnimating()) return;

        // Dodanie animacji przycisku
        this.animateButton(buttonEl, `button-${button.action}-animation`);

        // Wykonanie odpowiedniej akcji w zależności od typu przycisku
        switch (button.action) {
          case 'like':
            this.cardManager.swipeRight(swipeOptions);
            break;
          case 'dislike':
            this.cardManager.swipeLeft(swipeOptions);
            break;
          case 'maybe':
            this.cardManager.swipeUp(swipeOptions);
            break;
          case 'seen':
            this.cardManager.swipeDown(swipeOptions);
            break;
        }

        // iPhone bug workaround
        VideoCard.iphoneBugWorkaround();
      });
    });
  }

  public animateButton(button: HTMLElement, animationClass: string): void {
    // Dodanie klasy animacji
    button.classList.add(animationClass);

    // Wymuszenie stylu animacji bezpośrednio na elemencie
    const action = animationClass.split('-')[1]; // Wyciągnięcie typu akcji (like, dislike, maybe, seen)

    // Zapisujemy oryginalne style, aby je później przywrócić
    const originalBgColor = button.style.backgroundColor;
    const originalTransform = button.style.transform;
    const originalZIndex = button.style.zIndex;

    // Usunięcie animacji po określonym czasie
    setTimeout(() => {
      button.classList.remove(animationClass);
      // Przywrócenie oryginalnych stylów
      button.style.backgroundColor = originalBgColor;
      button.style.transform = originalTransform;
      button.style.zIndex = originalZIndex;
    }, 300);
  }

  public hideButtons(): void {
    this.container.style.display = 'none';
  }

  public showButtons(): void {
    this.container.style.display = 'flex';
  }

  /**
   * Aplikuje pozycjonowanie kontenera na podstawie konfiguracji
   */
  private applyPositioning(): void {
    // Ustawiamy pozycjonowanie absolutne dla kontenera
    this.container.style.position = 'absolute';

    // Aplikujemy pozycję pionową (od góry)
    if (this.config.verticalPosition !== undefined) {
      this.container.style.top = `${this.config.verticalPosition}px`;
    }

    // Aplikujemy pozycję poziomą (od prawej)
    if (this.config.horizontalPosition !== undefined) {
      this.container.style.right = `${this.config.horizontalPosition}px`;
    }
  }

  /**
   * Aktualizuje pozycjonowanie przycisków
   * @param verticalPosition Pozycja od góry w pikselach
   * @param horizontalPosition Pozycja od prawej w pikselach
   */
  public updatePositioning(verticalPosition?: number, horizontalPosition?: number): void {
    if (verticalPosition !== undefined) {
      this.config.verticalPosition = verticalPosition;
    }

    if (horizontalPosition !== undefined) {
      this.config.horizontalPosition = horizontalPosition;
    }

    // Aplikuj nowe pozycjonowanie
    this.applyPositioning();
  }

  // Metody dostępowe do przycisków
  public getLikeButton(): HTMLElement | undefined {
    return this.buttonElements[this.config.buttons.find(b => b.action === 'like')?.id || ''];
  }

  public getDislikeButton(): HTMLElement | undefined {
    return this.buttonElements[this.config.buttons.find(b => b.action === 'dislike')?.id || ''];
  }

  public getMaybeButton(): HTMLElement | undefined {
    return this.buttonElements[this.config.buttons.find(b => b.action === 'maybe')?.id || ''];
  }

  public getSeenButton(): HTMLElement | undefined {
    return this.buttonElements[this.config.buttons.find(b => b.action === 'seen')?.id || ''];
  }
}
