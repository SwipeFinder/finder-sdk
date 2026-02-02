import { CardManager } from '../cardManager';
import { SwipeOptions } from '../types';

export interface SideEmojisButtonsConfig {
  containerId?: string;
  buttonClass?: string;
  containerClass?: string;
  labelClass?: string;
  buttons: {
    id: string;
    action: 'like' | 'dislike';
    label: string;
    icon: string;
    altText: string;
  }[];
}

export class SideEmojisButtons {
  private container: HTMLElement;
  private buttonElements: {[key: string]: HTMLElement} = {};
  private cardManager: CardManager;
  private config: SideEmojisButtonsConfig;

  constructor(cardManager: CardManager, config: SideEmojisButtonsConfig) {
    this.cardManager = cardManager;
    this.config = config;

    const containerId = config.containerId || 'buttons';
    const containerEl = document.getElementById(containerId);

    if (!containerEl) {
      throw new Error(`Container element with id "${containerId}" not found`);
    }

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

    // Tryb kontrastowy dla kontenera - zawsze włączony
    this.container.classList.add('contrast-mode');

    // Tworzymy kontener dla przycisków bocznych
    const buttonsWrapper = document.createElement('div');
    buttonsWrapper.classList.add('side-buttons-wrapper');
    this.container.appendChild(buttonsWrapper);

    // Renderowanie przycisków - najpierw sprawdzamy, czy są przyciski like i dislike
    const likeButton = this.config.buttons.find(btn => btn.action === 'like');
    const dislikeButton = this.config.buttons.find(btn => btn.action === 'dislike');

    // Dodajemy przycisk "No" (dislike) po lewej stronie
    if (dislikeButton) {
      const dislikeContainer = document.createElement('div');
      dislikeContainer.classList.add('side-button-container', 'side-button-left');

      const buttonEl = document.createElement('div');
      buttonEl.id = dislikeButton.id;
      buttonEl.classList.add('button', 'side-button', 'dislike-btn');
      if (this.config.buttonClass) {
        buttonEl.classList.add(this.config.buttonClass);
      }

      // Dodanie klas dla trybu kontrastowego - zawsze włączone
      buttonEl.classList.add('contrast-mode-button');
      buttonEl.classList.add('contrast-mode-dislike');

      // Dodanie ikony
      const iconImg = document.createElement('img');
      iconImg.src = dislikeButton.icon;
      iconImg.alt = dislikeButton.altText;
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
      labelEl.textContent = dislikeButton.label;

      // Dodanie elementów do kontenera
      dislikeContainer.appendChild(buttonEl);
      dislikeContainer.appendChild(labelEl);
      buttonsWrapper.appendChild(dislikeContainer);

      // Zachowanie referencji do przycisku
      this.buttonElements[dislikeButton.id] = buttonEl;
    }

    // Dodajemy przycisk "Yes" (like) po prawej stronie
    if (likeButton) {
      const likeContainer = document.createElement('div');
      likeContainer.classList.add('side-button-container', 'side-button-right');

      const buttonEl = document.createElement('div');
      buttonEl.id = likeButton.id;
      buttonEl.classList.add('button', 'side-button', 'like-btn');
      if (this.config.buttonClass) {
        buttonEl.classList.add(this.config.buttonClass);
      }

      // Dodanie klas dla trybu kontrastowego - zawsze włączone
      buttonEl.classList.add('contrast-mode-button');
      buttonEl.classList.add('contrast-mode-like');

      // Dodanie ikony
      const iconImg = document.createElement('img');
      iconImg.src = likeButton.icon;
      iconImg.alt = likeButton.altText;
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
      labelEl.textContent = likeButton.label;

      // Dodanie elementów do kontenera
      likeContainer.appendChild(buttonEl);
      likeContainer.appendChild(labelEl);
      buttonsWrapper.appendChild(likeContainer);

      // Zachowanie referencji do przycisku
      this.buttonElements[likeButton.id] = buttonEl;
    }
  }

  public setupEventListeners(swipeOptions: SwipeOptions): void {
    // Szukamy przycisków like i dislike w konfiguracji
    const likeButton = this.config.buttons.find(btn => btn.action === 'like');
    const dislikeButton = this.config.buttons.find(btn => btn.action === 'dislike');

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

  // Przyciski maybe i seen nie są używane w tym stylu, ale implementujemy metody dla zgodności z interfejsem
  public getMaybeButton(): HTMLElement | undefined {
    return undefined;
  }

  public getSeenButton(): HTMLElement | undefined {
    return undefined;
  }
}
