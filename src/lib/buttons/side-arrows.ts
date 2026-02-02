import { CardManager } from '../cardManager';
import { SwipeOptions } from '../types';
import { HorizontalCtaTooltip } from '../components/HorizontalCtaTooltip/HorizontalCtaTooltip';
import { InteractionsEventBus } from '../InteractionsEventBus';
import { Creation } from '../types';

export interface SideArrowsButtonsConfig {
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
    enabled: boolean;
  }[];
  ctaText?: string; // Dodajemy opcjonalne pole dla tekstu CTA
  isDemoMode?: boolean; // Flaga trybu demo
}

export class SideArrowsButtons {
  private container: HTMLElement;
  private buttonElements: {[key: string]: HTMLElement} = {};
  private cardManager: CardManager;
  private config: SideArrowsButtonsConfig;
  public horizontalCtaTooltip: HorizontalCtaTooltip;

  constructor(cardManager: CardManager, config: SideArrowsButtonsConfig, interactionsEventBus: InteractionsEventBus, creation?: Creation) {
    this.cardManager = cardManager;
    this.config = config;

    const containerId = config.containerId || 'buttons';
    const containerEl = document.getElementById(containerId);

    if (!containerEl) {
      throw new Error(`Container element with id "${containerId}" not found`);
    }

    this.horizontalCtaTooltip = new HorizontalCtaTooltip(containerEl, interactionsEventBus, creation);

    this.container = containerEl;
  }


  public render(): void {
    // Usunięcie istniejących przycisków, jeśli istnieją
    this.container.innerHTML = '';

    // Dodanie klasy kontenera, jeśli zdefiniowana
    this.container.classList.add('side-buttons-container');
    if (this.config.containerClass) {
      this.container.classList.add(this.config.containerClass);
    }

    // Tworzymy kontener główny z układem grid/flex dla pozycjonowania przycisków
    const buttonsWrapper = document.createElement('div');
    buttonsWrapper.classList.add('side-buttons-wrapper');
    buttonsWrapper.style.display = 'grid';
    buttonsWrapper.style.gridTemplateColumns = '1fr auto 1fr';
    buttonsWrapper.style.gridTemplateRows = 'auto 1fr auto';
    buttonsWrapper.style.width = '100%';
    buttonsWrapper.style.height = '100%';
    buttonsWrapper.style.position = 'relative';
    this.container.appendChild(buttonsWrapper);

    // Renderowanie przycisków - najpierw sprawdzamy, czy są przyciski like, dislike, maybe i seen
    const likeButton = this.config.buttons.find(btn => btn.action === 'like' && btn.enabled);
    const dislikeButton = this.config.buttons.find(btn => btn.action === 'dislike' && btn.enabled);
    const maybeButton = this.config.buttons.find(btn => btn.action === 'maybe' && btn.enabled);
    const seenButton = this.config.buttons.find(btn => btn.action === 'seen' && btn.enabled);

    // Funkcja pomocnicza do tworzenia przycisku z określonym kierunkiem strzałki
    const createButton = (buttonConfig: typeof this.config.buttons[0], arrowDirection: 'left' | 'right' | 'up' | 'down') => {
      const buttonContainer = document.createElement('div');
      buttonContainer.classList.add('arrow-button');

      const buttonEl = document.createElement('div');
      buttonEl.id = buttonConfig.id;
      buttonEl.classList.add('button', 'side-button', `${buttonConfig.action}-btn`, 'round-button');
      if (this.config.buttonClass) {
        buttonEl.classList.add(this.config.buttonClass);
      }

      // Dodanie strzałki z odpowiednim kierunkiem
      const arrow = document.createElement('div');
      arrow.classList.add('arrow-icon');
      
      // Ustawiamy klasę strzałki i rotację dla góry/dół
      if (arrowDirection === 'left') {
        arrow.classList.add('arrow-left');
      } else if (arrowDirection === 'right') {
        arrow.classList.add('arrow-right');
      } else if (arrowDirection === 'up') {
        arrow.classList.add('arrow-up');
      } else if (arrowDirection === 'down') {
        arrow.classList.add('arrow-down');
      }
      
      arrow.setAttribute('aria-label', buttonConfig.altText);

      // Dodanie etykiety
      const labelEl = document.createElement('span');
      labelEl.classList.add('button-label', 'side-label');
      if (this.config.labelClass) {
        labelEl.classList.add(this.config.labelClass);
      }
      labelEl.textContent = buttonConfig.label;

      // Dodanie elementów do przycisku w odpowiedniej kolejności
        buttonEl.appendChild(arrow);
        buttonEl.appendChild(labelEl);

      buttonContainer.appendChild(buttonEl);
      
      // Zachowanie referencji do przycisku
      this.buttonElements[buttonConfig.id] = buttonEl;

      return buttonContainer;
    };

    // Przycisk Maybe - góra, środek
    if (maybeButton) {
      const maybeContainer = createButton(maybeButton, 'up');
      maybeContainer.style.gridColumn = '2';
      maybeContainer.style.gridRow = '1';
      maybeContainer.style.justifySelf = 'center';
      buttonsWrapper.appendChild(maybeContainer);
    }

    // Przycisk Dislike - lewa strona, środek
    if (dislikeButton) {
      const dislikeContainer = createButton(dislikeButton, 'left');
      dislikeContainer.style.gridColumn = '1';
      dislikeContainer.style.gridRow = '2';
      dislikeContainer.style.justifySelf = 'flex-start';
      dislikeContainer.style.alignSelf = 'center';
      buttonsWrapper.appendChild(dislikeContainer);
    }

    // Dodajemy tooltip CTA w środku, jeśli jesteśmy w trybie demo i mamy tekst CTA
    if (this.config.isDemoMode && this.config.ctaText) {
      this.horizontalCtaTooltip.render();
    }

    // Przycisk Like - prawa strona, środek
    if (likeButton) {
      const likeContainer = createButton(likeButton, 'right');
      likeContainer.style.gridColumn = '3';
      likeContainer.style.gridRow = '2';
      likeContainer.style.justifySelf = 'flex-end';
      likeContainer.style.alignSelf = 'center';
      buttonsWrapper.appendChild(likeContainer);
    }

    // Przycisk Seen - dół, środek
    if (seenButton) {
      const seenContainer = createButton(seenButton, 'down');
      seenContainer.style.gridColumn = '2';
      seenContainer.style.gridRow = '3';
      seenContainer.style.justifySelf = 'center';
      buttonsWrapper.appendChild(seenContainer);
    }

    // Upewniamy się, że kontener jest widoczny po renderowaniu
    this.showButtons();
  }

  // Metoda do ustawiania trybu demo - pokazuje lub ukrywa tooltip
  public setDemoMode(isDemoActive: boolean): void {
    this.config.isDemoMode = isDemoActive;

    if (!isDemoActive) {
      this.horizontalCtaTooltip.hide();
    }
  }

  public setupEventListeners(swipeOptions: SwipeOptions): void {
    // Szukamy przycisków like, dislike, maybe i seen w konfiguracji
    const likeButton = this.config.buttons.find(btn => btn.action === 'like');
    const dislikeButton = this.config.buttons.find(btn => btn.action === 'dislike');
    const maybeButton = this.config.buttons.find(btn => btn.action === 'maybe');
    const seenButton = this.config.buttons.find(btn => btn.action === 'seen');

    // Dodajemy nasłuchiwanie dla przycisku "Maybe"
    if (maybeButton) {
      const maybeEl = this.buttonElements[maybeButton.id];
      if (maybeEl) {
        maybeEl.addEventListener('click', () => {

          // Zapobiegamy wielokrotnemu kliknięciu podczas animacji
          if (swipeOptions.isAnimating()) return;

          // Dodanie animacji przycisku
          this.animateButton(maybeEl, 'button-maybe-animation');
          this.cardManager.swipeUp(swipeOptions);
        });
      }
    }

    // Dodajemy nasłuchiwanie dla przycisku "No" (dislike)
    if (dislikeButton) {
      const dislikeEl = this.buttonElements[dislikeButton.id];
      if (dislikeEl) {
        dislikeEl.addEventListener('click', () => {

          // Zapobiegamy wielokrotnemu kliknięciu podczas animacji
          if (swipeOptions.isAnimating()) return;

          // Dodanie animacji przycisku
          this.animateButton(dislikeEl, 'button-dislike-animation');
          this.cardManager.swipeLeft(swipeOptions);
        });
      }
    }

    // Dodajemy nasłuchiwanie dla przycisku "Yes" (like)
    if (likeButton) {
      const likeEl = this.buttonElements[likeButton.id];
      if (likeEl) {
        likeEl.addEventListener('click', () => {

          // Zapobiegamy wielokrotnemu kliknięciu podczas animacji
          if (swipeOptions.isAnimating()) return;

          // Dodanie animacji przycisku
          this.animateButton(likeEl, 'button-like-animation');
          this.cardManager.swipeRight(swipeOptions);
        });
      }
    }

    // Dodajemy nasłuchiwanie dla przycisku "Seen"
    if (seenButton) {
      const seenEl = this.buttonElements[seenButton.id];
      if (seenEl) {
        seenEl.addEventListener('click', () => {

          // Zapobiegamy wielokrotnemu kliknięciu podczas animacji
          if (swipeOptions.isAnimating()) return;

          // Dodanie animacji przycisku
          this.animateButton(seenEl, 'button-seen-animation');
          this.cardManager.swipeDown(swipeOptions);
        });
      }
    }
  }

  public animateButton(button: HTMLElement, animationClass: string): void {
    button.classList.add(animationClass);
    setTimeout(() => {
      button.classList.remove(animationClass);
    }, 300);
  }

  public hideButtons(): void {
    this.container.style.display = 'none';
  }

  public showButtons(): void {
    this.container.style.display = 'flex';
  }

  // Metody dostępowe do przycisków
  public getLikeButton(): HTMLElement | undefined {
    const likeButton = this.config.buttons.find(btn => btn.action === 'like');
    return likeButton ? this.buttonElements[likeButton.id] : undefined;
  }

  public getDislikeButton(): HTMLElement | undefined {
    const dislikeButton = this.config.buttons.find(btn => btn.action === 'dislike');
    return dislikeButton ? this.buttonElements[dislikeButton.id] : undefined;
  }

  public getMaybeButton(): HTMLElement | undefined {
    const maybeButton = this.config.buttons.find(btn => btn.action === 'maybe');
    return maybeButton ? this.buttonElements[maybeButton.id] : undefined;
  }

  public getSeenButton(): HTMLElement | undefined {
    const seenButton = this.config.buttons.find(btn => btn.action === 'seen');
    return seenButton ? this.buttonElements[seenButton.id] : undefined;
  }
}
