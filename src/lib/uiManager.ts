import { Card, Creation, SwipeOptions, StateManager, Category } from './types';
import { CardManager } from './cardManager';
import { VerticalEmojisButtons, VerticalEmojisButtonsConfig } from './buttons/vertical-emojis';
import { SideEmojisButtons, SideEmojisButtonsConfig } from './buttons/side-emojis';
import { SideArrowsButtons, SideArrowsButtonsConfig } from './buttons/side-arrows';
import { HistoryButton } from './components/HistoryButton/HistoryButton';
import { FiltersButton } from './components/FiltersButton/FiltersButton';
import { CardsCounter } from './components/CardsCounter/CardsCounter';

// Importujemy pliki SVG bezpośrednio
import yesEmojiSrc from '../assets/emoji/regular/yes.svg';
import noEmojiSrc from '../assets/emoji/regular/no.svg';
import maybeEmojiSrc from '../assets/emoji/regular/maybe.svg';
import seenEmojiSrc from '../assets/emoji/regular/seen.svg';
import { monitorManager } from "./monitorManager";
import { updateCssVariableProperty } from '../helpers/update-css-variable-property';
import { InteractionsEventBus } from './InteractionsEventBus';
import { SummaryManager } from './summaryManager';

export interface NavigationContext {
  cards: Card[];
  creation: Creation | null;
  swipeOptions: SwipeOptions;
  maxVisibleCards: number;
  getCurrentCardIndex: () => number;
  setCurrentCardIndex: (index: number) => void;
  setIsAnimating: (value: boolean) => void;
  getCardsContainer: () => HTMLElement;
  setCardsContainer: (container: HTMLElement) => void;
  setCardManager: (cardManager: CardManager) => void;
  setButtonsManager: (buttonsManager: VerticalEmojisButtons) => void;
}

export class UIManager {
  private cardManager: CardManager;
  private stateManager: StateManager;
  private buttonsManager?: VerticalEmojisButtons | SideEmojisButtons | SideArrowsButtons;
  private activeStyle: string = 'vertical-emojis';
  private cardsCounter: CardsCounter | null = null;
  private historyButton: HistoryButton | null = null;
  private filtersButton: FiltersButton | null = null;
  public summaryManager: SummaryManager | null = null;
  private categories: Category[] = [];
  private interactionsEventBus: InteractionsEventBus;
  private resizeObserver: ResizeObserver | null = null;
  private isDynamicSize: boolean = false;
  private resizeTimeout: number | null = null;
  public navigationContext: NavigationContext | null = null;

  constructor(cardManager: CardManager, stateManager: StateManager, interactionsEventBus: InteractionsEventBus) {
    this.cardManager = cardManager;
    this.stateManager = stateManager;
    this.interactionsEventBus = interactionsEventBus;

    this.interactionsEventBus.onCardChanged((event) => {
      this.updateLogoVisibility(event.detail.currentCard);
    });
  }

  public setNavigationContext(context: NavigationContext): void {
    this.navigationContext = context;
  }

  /**
   * Ustawia kategorie do użycia w komponentach UI
   */
  public setCategories(categories: Category[]): void {
    this.categories = categories;

    // Jeśli filtersButton już istnieje, zaktualizuj jego kategorie
    if (this.filtersButton) {
      this.filtersButton.updateCategories(categories);
    }
  }

  /**
   * Inicjalizuje przyciski na podstawie wybranego stylu
   */
  public initButtons(creation?: Creation): VerticalEmojisButtons | SideEmojisButtons | SideArrowsButtons | null {
    if (creation && creation.activeModeStyle) {
      this.activeStyle = creation.activeModeStyle;
    }

    // Inicjalizujemy odpowiedni styl przycisków
    switch (this.activeStyle) {
      case 'vertical-emojis':
        return this.initVerticalEmojisButtons(creation);
      case 'side-emojis':
        return this.initSideEmojisButtons(creation);
      case 'side-arrows':
        return this.initSideArrowsButtons(creation);
      // Tutaj możesz dodać więcej przypadków dla innych stylów przycisków
      // case 'horizontal-buttons':
      //   return this.initHorizontalButtons();
      default:
        console.warn(`Nieznany styl przycisków: ${this.activeStyle}. Używam domyślnego.`);
        return this.initVerticalEmojisButtons(creation);
    }
  }

  /**
   * Inicjalizuje przyciski w stylu pionowych emoji
   */
  private initVerticalEmojisButtons(creation?: Creation): VerticalEmojisButtons {
    const config: VerticalEmojisButtonsConfig = {
      containerId: 'buttonsContainer',
      buttons: [
        {
          id: 'likeBtn',
          action: 'like',
          label: creation?.swipeOptions?.right?.label || 'YES',
          icon: yesEmojiSrc,
          altText: 'Yes'
        },
        {
          id: 'dislikeBtn',
          action: 'dislike',
          label: creation?.swipeOptions?.left?.label || 'NO',
          icon: noEmojiSrc,
          altText: 'No'
        },
        {
          id: 'maybeBtn',
          action: 'maybe',
          label: creation?.swipeOptions?.up?.label || 'MAYBE',
          icon: maybeEmojiSrc,
          altText: 'Maybe'
        },
        {
          id: 'seenBtn',
          action: 'seen',
          label: creation?.swipeOptions?.down?.label || 'SEEN',
          icon: seenEmojiSrc,
          altText: 'Seen'
        }
      ],
      // Przekazujemy tekst CTA
      tooltipText: creation?.tooltipText,
      // Dodajemy kolor tekstu tooltipa
      tooltipTextColor: creation?.tooltipTextColor,
      // Dodajemy rozmiar tekstu tooltipa
      tooltipTextSize: creation?.tooltipTextSize,
      tooltipBackgroundColor: creation?.tooltipBackgroundColor,
      // Dodajemy pole tooltipKeep
      tooltipKeep: creation?.tooltipKeep,
      // Dodajemy nowe pola pozycjonowania
      verticalPosition: creation?.emojiButtonsVerticalPosition,
      horizontalPosition: creation?.emojiButtonsHorizontalPosition
    };

    this.buttonsManager = new VerticalEmojisButtons(this.cardManager, config, this.interactionsEventBus, creation);
    this.buttonsManager.render();

    return this.buttonsManager;
  }

  /**
   * Inicjalizuje przyciski w stylu bocznych emoji
   */
  private initSideEmojisButtons(creation?: Creation): SideEmojisButtons {
    const config: SideEmojisButtonsConfig = {
      containerId: 'buttonsContainer',
      buttons: [
        {
          id: 'likeBtn',
          action: 'like',
          label: creation?.swipeOptions?.right?.label || 'YES',
          icon: yesEmojiSrc,
          altText: 'Yes'
        },
        {
          id: 'dislikeBtn',
          action: 'dislike',
          label: creation?.swipeOptions?.left?.label || 'NO',
          icon: noEmojiSrc,
          altText: 'No'
        }
      ]
    };

    const sideButtons = new SideEmojisButtons(this.cardManager, config);
    sideButtons.render();
    this.buttonsManager = sideButtons;

    return sideButtons;
  }

  /**
   * Inicjalizuje przyciski w stylu bocznych strzałek
   */
  private initSideArrowsButtons(creation?: Creation): SideArrowsButtons {
    const config: SideArrowsButtonsConfig = {
      containerId: 'buttonsContainer',
      buttons: [
        {
          id: 'likeBtn',
          action: 'like',
          label: creation?.swipeOptions?.right?.label || 'YES',
          icon: yesEmojiSrc,
          altText: 'Yes',
          enabled: creation?.swipeOptions?.right?.enabled ?? true,
        },
        {
          id: 'dislikeBtn',
          action: 'dislike',
          label: creation?.swipeOptions?.left?.label || 'NO',
          icon: noEmojiSrc,
          altText: 'No',
          enabled: creation?.swipeOptions?.left?.enabled ?? true,
        },
        {
          id: 'maybeBtn',
          action: 'maybe',
          label: creation?.swipeOptions?.up?.label || 'MAYBE',
          icon: maybeEmojiSrc,
          altText: 'Maybe',
          enabled: creation?.swipeOptions?.up?.enabled ?? true,
        },
        {
          id: 'seenBtn',
          action: 'seen',
          label: creation?.swipeOptions?.down?.label || 'SEEN',
          icon: seenEmojiSrc,
          altText: 'Seen',
          enabled: creation?.swipeOptions?.down?.enabled ?? true,
        }
      ],
      // Dodajemy tekst CTA z obiektu creation, jeśli istnieje
      ctaText: creation?.tooltipText || '',
      // Zakładamy, że jesteśmy w trybie demo, jeśli obiekt creation istnieje i ma ustawiony tekst cta
      isDemoMode: Boolean(creation?.tooltipText)
    };

    const sideButtons = new SideArrowsButtons(this.cardManager, config, this.interactionsEventBus, creation);
    sideButtons.render();
    this.buttonsManager = sideButtons;

    return sideButtons;
  }

  /**
   * Konfiguruje nasłuchiwanie zdarzeń dla przycisków
   */
  public setupEventListeners(swipeOptions: SwipeOptions): void {
    if (this.buttonsManager) {
      this.buttonsManager.setupEventListeners(swipeOptions);
    }
  }

  /**
   * Ukrywa przyciski
   */
  public hideButtons(): void {
    if (this.buttonsManager) {
      this.buttonsManager.hideButtons();
    }
  }

  /**
   * Pokazuje przyciski
   */
  public showButtons(): void {
    if (this.buttonsManager) {
      // Sprawdź, czy buttonsManager ma metodę showButtons
      if (typeof this.buttonsManager.showButtons === 'function') {
        this.buttonsManager.showButtons();
      } else {
        // Jeśli nie ma takiej metody, ponownie renderujemy przyciski
        this.buttonsManager.render();
      }
    }
  }

  /**
   * Resets the summary view to allow showing cards again.
   * Call this before navigating back to a card from summary screen.
   */
  public resetSummaryView(): void {
    if (this.summaryManager) {
      this.summaryManager.resetDisplayState();
    }
  }

  /**
   * Checks if summary view is currently displayed
   */
  public isSummaryDisplayed(): boolean {
    return this.summaryManager?.getIsDisplayed() ?? false;
  }

  /**
   * Aktualizuje widoczność przycisków na podstawie ustawień w kreacji
   */
  public updateButtonsVisibility(creation: Creation): void {
    if (!this.buttonsManager) return;

    const swipeOptions = creation.swipeOptions;

    // Pobieramy przyciski z managera przycisków
    const likeBtn = this.buttonsManager.getLikeButton();
    const dislikeBtn = this.buttonsManager.getDislikeButton();
    const maybeBtn = this.buttonsManager.getMaybeButton();
    const seenBtn = this.buttonsManager.getSeenButton();

    // Aktualizujemy widoczność przycisków na podstawie ustawień enabled
    if (likeBtn) {
      const likeBtnContainer = likeBtn.closest('.button-container') as HTMLElement;
      if (likeBtnContainer) {
        likeBtnContainer.style.display = swipeOptions.right.enabled ? '' : 'none';
      }
    }

    if (dislikeBtn) {
      const dislikeBtnContainer = dislikeBtn.closest('.button-container') as HTMLElement;
      if (dislikeBtnContainer) {
        dislikeBtnContainer.style.display = swipeOptions.left.enabled ? '' : 'none';
      }
    }

    if (maybeBtn) {
      const maybeBtnContainer = maybeBtn.closest('.button-container') as HTMLElement;
      if (maybeBtnContainer) {
        maybeBtnContainer.style.display = swipeOptions.up.enabled ? '' : 'none';
      }
    }

    if (seenBtn) {
      const seenBtnContainer = seenBtn.closest('.button-container') as HTMLElement;
      if (seenBtnContainer) {
        seenBtnContainer.style.display = swipeOptions.down.enabled ? '' : 'none';
      }
    }
  }

  /**
   * Inicjalizuje licznik kart jeśli jest włączony w konfiguracji
   * @param creation Konfiguracja kreacji
   * @param totalCards Całkowita liczba kart
   * @param currentCardIndex Indeks aktualnej karty
   */
  public initCardsCounter(creation: Creation | null): void {
    if (!creation) {
      console.warn('Cannot initialize cards counter - creative object is missing');
      return;
    }

    // Znajdź główny kontener aplikacji
    const adContainer = document.querySelector('.ad-container') as HTMLElement;
    if (!adContainer) {
      console.error('Nie znaleziono kontenera aplikacji dla licznika kart');
      return;
    }

    this.cardsCounter = new CardsCounter(creation, adContainer, this.interactionsEventBus);
  }

  /**
   * Aktualizuje konfigurację licznika kart
   * @param creation Nowa konfiguracja kreacji
   */
  public updateCardsCounterConfig(creation: Creation): void {
    if (!this.cardsCounter) {
      console.warn('Cannot update cards counter config - cards counter is not initialized');
      return;
    }

    this.cardsCounter.updateConfig(creation);
  }

  /**
   * Usuwa licznik kart z DOM
   */
  private removeCardsCounter(): void {
    if (this.cardsCounter) {
      this.cardsCounter.remove();
      this.cardsCounter = null;
    }
  }


  /**
   * Zwraca referencję do bieżącego menedżera przycisków
   */
  public getButtonsManager() {
    return this.buttonsManager || null;
  }

  /**
   * Ukrywa tekst CTA
   * Ta metoda jest kompatybilna wstecz i deleguje wywołanie do odpowiedniego managera przycisków
   */
  public hideCtaText(): void {
    if (this.buttonsManager) {
      if (this.activeStyle === 'vertical-emojis') {
        const verticalButtons = this.buttonsManager as VerticalEmojisButtons;
        verticalButtons.verticalCtaTooltip.hideOnFirstSwipe();
      } else if (this.activeStyle === 'side-arrows') {
        const sideArrowsButtons = this.buttonsManager as SideArrowsButtons;
        sideArrowsButtons.horizontalCtaTooltip.hideOnFirstSwipe();
      }
    }
  }

  public updateAssetTooltips(creation: Creation | null): void {
    if (!creation || !creation.assetTooltips) return;

    if (this.buttonsManager && this.activeStyle === 'vertical-emojis') {
      const verticalButtons = this.buttonsManager as VerticalEmojisButtons;
      verticalButtons.verticalCtaTooltip.updateAssetTooltips(creation.assetTooltips);
    }
    if (this.buttonsManager && this.activeStyle === 'side-arrows') {
      const sideArrowsButtons = this.buttonsManager as SideArrowsButtons;
      sideArrowsButtons.horizontalCtaTooltip.updateAssetTooltips(creation.assetTooltips);
    }
  }

  public updateTooltipBottomOffset(creation: Creation | null): void {
    if (!creation || !creation.tooltipBottomOffset) return;

    if (this.buttonsManager && this.activeStyle === 'side-arrows') {
      const sideArrowsButtons = this.buttonsManager as SideArrowsButtons;
      sideArrowsButtons.horizontalCtaTooltip.updateBottomOffset(creation.tooltipBottomOffset);
    }
  }

  public initCtaText(creation: Creation | null): void {
    if (!creation || creation.tooltipText === undefined) return;

    this.updateCtaText(creation);
  }

  public updateCtaText(creation: Creation | null): void {
    if (!creation || creation.tooltipText === undefined) return;

    if (this.buttonsManager && this.activeStyle === 'vertical-emojis') {
      const verticalButtons = this.buttonsManager as VerticalEmojisButtons;
      verticalButtons.verticalCtaTooltip.updateText(creation.tooltipText);
    }
    if (this.buttonsManager && this.activeStyle === 'side-arrows') {
      const sideArrowsButtons = this.buttonsManager as SideArrowsButtons;
      sideArrowsButtons.horizontalCtaTooltip.updateText(creation.tooltipText);
    }
  }

  public updateCtaTextColor(creation: Creation | null): void {
    if (!creation || !creation.tooltipTextColor) return;

    if (this.buttonsManager && this.activeStyle === 'vertical-emojis') {
      const verticalButtons = this.buttonsManager as VerticalEmojisButtons;
      verticalButtons.verticalCtaTooltip.updateTextColor(creation.tooltipTextColor);
    }
    if (this.buttonsManager && this.activeStyle === 'side-arrows') {
      const sideArrowsButtons = this.buttonsManager as SideArrowsButtons;
      sideArrowsButtons.horizontalCtaTooltip.updateTextColor(creation.tooltipTextColor);
    }
  }

  public initTooltipTextSize(creation: Creation | null): void {
    if (!creation || creation.tooltipTextSize === undefined) return;

    this.updateTooltipTextSize(creation);
  }

  public updateTooltipTextSize(creation: Creation | null): void {
    if (!creation || !creation.tooltipTextSize) {
      console.warn('Cannot update tooltipTextSize - creative object is missing');
      return;
    }

    if (this.buttonsManager && this.activeStyle === 'vertical-emojis') {
      const verticalButtons = this.buttonsManager as VerticalEmojisButtons;
      verticalButtons.verticalCtaTooltip.updateTextSize(creation.tooltipTextSize);
    }
    if (this.buttonsManager && this.activeStyle === 'side-arrows') {
      const sideArrowsButtons = this.buttonsManager as SideArrowsButtons;
      sideArrowsButtons.horizontalCtaTooltip.updateTextSize(creation.tooltipTextSize);
    }
  }

  public updateTooltipKeep(creation: Creation | null): void {
    if (!creation || !creation.tooltipKeep) {
      console.warn('Cannot update tooltipKeep - creative object is missing');
      return;
    }

    if (this.buttonsManager && this.activeStyle === 'vertical-emojis') {
      const verticalButtons = this.buttonsManager as VerticalEmojisButtons;
      verticalButtons.verticalCtaTooltip.setTooltipKeep(creation.tooltipKeep);
    }
    if (this.buttonsManager && this.activeStyle === 'side-arrows') {
      const sideArrowsButtons = this.buttonsManager as SideArrowsButtons;
      sideArrowsButtons.horizontalCtaTooltip.setTooltipKeep(creation.tooltipKeep);
    }
  }

  public initTooltipBackgroundColor(creation: Creation | null): void {
    this.updateTooltipBackgroundColor(creation);
  }

  public updateTooltipBackgroundColor(creation: Creation | null): void {
    if (!creation || !creation.tooltipBackgroundColor) {
      console.warn('Cannot update tooltipBackgroundColor - creative object is missing');
      return;
    }

    if (this.buttonsManager && this.activeStyle === 'vertical-emojis') {
      const verticalButtons = this.buttonsManager as VerticalEmojisButtons;
      verticalButtons.verticalCtaTooltip.updateBackgroundColor(creation.tooltipBackgroundColor);
    }
    if (this.buttonsManager && this.activeStyle === 'side-arrows') {
      const sideArrowsButtons = this.buttonsManager as SideArrowsButtons;
      sideArrowsButtons.horizontalCtaTooltip.updateBackgroundColor(creation.tooltipBackgroundColor);
    }
  }



  public initInnerGradientColor(creation: Creation | null): void {
    if (!creation || !creation.innerGradientColor) return;

    this.applyInnerGradientColor(creation.innerGradientColor);
  }

  public updateInnerGradientColor(color: string): void {
    this.applyInnerGradientColor(color);
  }

  private applyInnerGradientColor(color: string): void {
    updateCssVariableProperty('--inner-gradient-color', color);
    console.log(`Inner gradient color updated to: ${color}`);
  }

  /**
   * Inicjalizuje i wyświetla logo jeśli jest dostępne w konfiguracji kreacji
   * @param creation Konfiguracja kreacji
   */
  public initLogo(creation: Creation | null): void {
    if (!creation || !creation.logoUrl) return;

    let logoElement = document.getElementById('adLogo');
    if (!logoElement) {
      logoElement = document.createElement('img');
      logoElement.id = 'adLogo';
      logoElement.classList.add('ad-logo');

      const adContainer = document.querySelector('.ad-container');
      if (adContainer) {
        adContainer.appendChild(logoElement);
      }
    }

    // Ustawiamy URL logo
    logoElement.setAttribute('src', creation.logoUrl);

    // Ustawiamy rozmiar logo jeśli zdefiniowany
    if (creation.logoSize) {
      logoElement.style.width = `${creation.logoSize}px`;
      logoElement.style.height = 'auto'; // Zachowanie proporcji
    }

    // Ustawiamy pozycję logo
    if (creation.logoPosition) {
      // Parsuj wartość pozycji w formacie "XxY" (np. "50x50") - wartości to procenty (0-100)
      // 0x0 = lewy górny róg, 50x50 = środek, 100x100 = prawy dolny róg
      const positionMatch = creation.logoPosition.match(/^(\d+)x(\d+)$/);
      if (positionMatch) {
        const leftPercent = parseInt(positionMatch[1], 10);
        const topPercent = parseInt(positionMatch[2], 10);

        // Ustaw pozycję w procentach z wycentrowaniem względem środka loga
        logoElement.style.left = `${leftPercent}%`;
        logoElement.style.top = `${topPercent}%`;
        logoElement.style.transform = 'translate(-50%, -50%)';
      } else {
        // Domyślna pozycja to lewy górny róg w przypadku nieprawidłowego formatu
        logoElement.classList.add('logo-position-left');
      }
    } else {
      // Domyślna pozycja to lewy górny róg
      logoElement.classList.add('logo-position-left');
    }
  }

  /**
   * Ukrywa logo jeśli hideLogoInActiveMode jest ustawione na true w konfiguracji kreacji
   * @param creation Konfiguracja kreacji
   */
  public hideLogo(creation: Creation | null): void {
    if (!creation || !creation.hideLogoInActiveMode) return;

    const logoElement = document.getElementById('adLogo');
    if (logoElement) {
      logoElement.style.display = 'none';
    }
  }

  /**
   * Pokazuje logo
   */
  public showLogo(): void {
    const logoElement = document.getElementById('adLogo');
    if (logoElement) {
      logoElement.style.display = '';
    }
  }

  /**
   * Ukrywa logo dla konkretnej karty (używane gdy karta ma displayLogo = false)
   */
  public hideLogoForCard(): void {
    const logoElement = document.getElementById('adLogo');
    if (logoElement) {
      logoElement.style.display = 'none';
    }
  }

  /**
   * Aktualizuje widoczność logo na podstawie właściwości displayLogo aktualnej karty
   * @param card Aktualna karta na górze stosu
   */
  public updateLogoVisibility(card: Card | null): void {
    if (!card) return;

    // Domyślnie displayLogo jest true (jeśli nie jest zdefiniowane)
    const displayLogo = card.displayLogo !== false;

    if (displayLogo) {
      this.showLogo();
    } else {
      this.hideLogoForCard();
    }
  }

  /**
   * Tworzy i dodaje stały przycisk karty, który nie porusza się podczas przesuwania kart
   */
  public createStaticCardButton(creation: Creation): void {
    // Sprawdź, czy mamy niezbędne dane do utworzenia przycisku - wystarczy tylko tekst
    if (!creation || !creation.cardButtonText) {
      return;
    }

    // Znajdź główny kontener aplikacji
    const adContainer = document.querySelector('.ad-container') as HTMLElement;
    if (!adContainer) {
      console.error('Nie znaleziono kontenera aplikacji');
      return;
    }

    // Sprawdź, czy przycisk już istnieje (aby uniknąć duplikatów)
    if (document.querySelector('.card-button')) {
      return;
    }

    // Utwórz przycisk
    const cardButton = document.createElement('a');
    cardButton.className = 'card-button';
    cardButton.textContent = creation.cardButtonText;

    // Ustaw URL - użyj cardButtonUrl lub tymczasowy "#" jeśli nie ma
    const buttonUrl = creation.cardButtonUrl || "#";

    // Dodaj obsługę zdarzenia onClick
    cardButton.onclick = (e) => {
      e.preventDefault();
      monitorManager.sendButtonClickEvent();

      // Jeśli URL to "#", nie otwieraj nowego okna
      if (buttonUrl === "#") {
        console.log('Przycisk karty kliknięty, ale URL nie jest ustawiony');
        return;
      }

      const url = (window as any).clickTag || buttonUrl;
      window.open(url, '_blank');
    };

    // Dodaj styl kursora, aby wskazać, że element jest klikalny
    cardButton.style.cursor = 'pointer';

    // Dodaj przycisk do kontenera
    adContainer.appendChild(cardButton);
  }

  public updateCardButtonStyleVariables(creation: Creation | null): void {
    if (!creation) return;
    updateCssVariableProperty('--card-button-position-bottom', creation.cardButtonPosition, 'px');
    updateCssVariableProperty('--card-button-background-color', creation.cardButtonBackgroundColor);
    updateCssVariableProperty('--card-button-background-color-transition', creation.cardButtonBackgroundColorTransition);
    updateCssVariableProperty('--card-button-text-color', creation.cardButtonTextColor);
    updateCssVariableProperty('--card-button-font-size', creation.cardButtonFontSize, 'px');
  }

  public initSummaryManager(creation: Creation | null): void {
    if (!creation) return;

    const adContainer = document.querySelector('.ad-container') as HTMLElement;
    if (!adContainer) {
      console.error('Ad container not found');
      return;
    }

    this.summaryManager = new SummaryManager(adContainer, this.stateManager, creation);
  }

  public updateSummaryStyleVariables(creation: Creation | null): void {
    if (!creation) return;
    updateCssVariableProperty('--summary-tabs-background-color', creation.summaryTabsBackgroundColor);
    updateCssVariableProperty('--summary-tabs-border-color', creation.summaryTabsBorderColor);
    updateCssVariableProperty('--summary-card-item-background-color', creation.summaryCardItemBackgroundColor);
    updateCssVariableProperty('--summary-card-item-text-color', creation.summaryCardItemTextColor);
    updateCssVariableProperty('--summary-content-background-color', creation.summaryContentBackgroundColor);
    updateCssVariableProperty('--summary-explaination-visible', creation.summaryTabExplainationVisible ? 'flex' : 'none');
  }


  public updateLocalHistoryStyleVariables(creation: Creation | null): void {
    if (!creation) return;
    updateCssVariableProperty('--local-history-button-color', creation.localHistoryButtonColor);
    updateCssVariableProperty('--local-history-button-size', creation.localHistoryButtonSize, 'px');
    updateCssVariableProperty('--local-history-button-position', creation.localHistoryButtonPosition, 'px');
    updateCssVariableProperty('--local-history-button-tooltip-visible', creation.localHistoryTooltipText ? 'flex' : 'none');
    updateCssVariableProperty('--local-history-button-tooltip-text-size', creation.localHistoryTooltipTextSize, 'px');
    updateCssVariableProperty('--local-history-button-tooltip-text-color', creation.localHistoryTooltipTextColor);
    updateCssVariableProperty('--local-history-button-tooltip-background-color', creation.localHistoryTooltipBackgroundColor);
  }

  public updateLocalHistoryCTAText(creation: Creation | null): void {
    if (!creation) return;
    this.historyButton?.updateCTAText();
  }

  /**
   * Inicjalizuje przycisk historii kart jeśli jest włączony w konfiguracji
   * @param creation Konfiguracja kreacji
   */
  public initHistoryButton(creation: Creation | null): void {
    if (!creation || !creation.enableLocalHistory) {
      // Usuń przycisk jeśli istnieje, ale flaga jest wyłączona
      this.removeHistoryButton();
      return;
    }

    // Znajdź główny kontener aplikacji
    const adContainer = document.querySelector('.ad-container') as HTMLElement;
    if (!adContainer) {
      console.error('Nie znaleziono kontenera aplikacji dla przycisku historii');
      return;
    }

    // Usuń poprzedni przycisk jeśli istnieje
    this.removeHistoryButton();

    // Utwórz nowy przycisk historii z AppStateManager
    this.historyButton = new HistoryButton(creation, adContainer, this.stateManager, this.interactionsEventBus);
    this.historyButton.render();
  }

  /**
   * Usuwa przycisk historii z DOM
   */
  public removeHistoryButton(): void {
    if (this.historyButton) {
      this.historyButton.remove();
      this.historyButton = null;
    }
  }

  /**
   * Inicjalizuje przycisk filtrów jeśli jest włączony w konfiguracji
   * @param creation Konfiguracja kreacji
   */
  public initFiltersButton(creation: Creation | null): void {
    if (!creation || !creation.enableFilters) {
      // Usuń przycisk jeśli istnieje, ale flaga jest wyłączona
      this.removeFiltersButton();
      return;
    }

    // Znajdź główny kontener aplikacji
    const adContainer = document.querySelector('.ad-container') as HTMLElement;
    if (!adContainer) {
      console.error('Nie znaleziono kontenera aplikacji dla przycisku filtrów');
      return;
    }

    // Usuń poprzedni przycisk jeśli istnieje
    this.removeFiltersButton();

    // Utwórz nowy przycisk filtrów z kategoriami
    this.filtersButton = new FiltersButton(creation, adContainer, this.stateManager, this.categories);
    this.filtersButton.render();
  }

  /**
   * Usuwa przycisk filtrów z DOM
   */
  public removeFiltersButton(): void {
    if (this.filtersButton) {
      this.filtersButton.remove();
      this.filtersButton = null;
    }
  }

  /**
   * Zwraca instancję FiltersButton
   */
  public getFiltersButton() {
    return this.filtersButton;
  }

  /**
   * Aktualizuje ikonę kontroli dźwięku
   */
  public updateVolumeIcon(): void {
    this.cardManager.updateVolumeIcon();
  }

  /**
   * Aktualizuje rozmiar przycisków emoji
   */
  public updateEmojiButtonSize(size: number): void {
    // Tworzymy dynamiczny styl CSS dla rozmiaru przycisków
    updateCssVariableProperty('--emoji-button-size', size, 'px');
    let styleElement = document.getElementById('dynamic-emoji-button-styles') as HTMLStyleElement;

    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'dynamic-emoji-button-styles';
      document.head.appendChild(styleElement);
    }

    // Bezpośrednio przypisujemy CSS z dynamicznym rozmiarem
    styleElement.textContent = `
      .button {
        width: ${size}px !important;
        height: ${size}px !important;
      }
      
      .emoji-icon {
        width: ${Math.round(size * 0.875)}px !important;
        height: ${Math.round(size * 0.875)}px !important;
      }
      
      .side-button {
        width: ${Math.round(size * 1.4)}px !important;
        height: ${Math.round(size * 1.4)}px !important;
      }
      
      .round-button {
        width: ${Math.round(size * 1.25)}px !important;
        height: ${Math.round(size * 1.25)}px !important;
      }
    `;

    console.log(`Rozmiar przycisków emoji został zaktualizowany do ${size}px`);
  }

  /**
   * Centralna metoda do aplikowania rozmiaru kreatywu
   * Używana zarówno podczas inicjalizacji jak i aktualizacji rozmiaru
   */
  public applyCreativeSize(size: string): void {
    const adContainer = document.querySelector('.ad-container') as HTMLElement;
    if (!adContainer) {
      console.warn('Ad container not found, retrying in 100ms...');
      setTimeout(() => this.applyCreativeSize(size), 100);
      return;
    }

    // Cleanup previous observers if switching from dynamic to fixed size
    if (size !== "dynamic" && this.isDynamicSize) {
      this.cleanupResizeObservers();
    }

    let width = 300;
    let height = 600;

    if (size === "dynamic") {
      this.isDynamicSize = true;
      adContainer.classList.add('dynamic');

      // Get current viewport dimensions
      const viewportDimensions = this.getViewportDimensions();
      width = viewportDimensions.width;
      height = viewportDimensions.height;

      // Setup dynamic resize observers
      this.setupDynamicResize(adContainer);
    } else {
      this.isDynamicSize = false;
      adContainer.classList.remove('dynamic');

      const [parsedWidth, parsedHeight] = size.split('x').map((stringifiedSize) => parseInt(stringifiedSize, 10));
      if (parsedWidth && parsedHeight) {
        width = parsedWidth;
        height = parsedHeight;
      }
    }

    this.updateContainerDimensions(adContainer, width, height);
    console.log(`Rozmiar kreatywu ustawiony na: ${size} (${width}x${height}px)`);
  }

  /**
   * Inicjalizuje rozmiar kreatywu na podstawie danych creation
   */
  public initCreativeSize(creation: Creation | null): void {
    if (creation && creation.size) {
      this.applyCreativeSize(creation.size);
    } else {
      // Fallback do domyślnego rozmiaru
      console.warn('Creation not available or no size specified, applying default size');
      this.applyCreativeSize('300x600');
    }
  }

  /**
   * Aktualizuje rozmiar kreatywu (używane przez CreatorManager)
   */
  public updateCreativeSize(size: string): void {
    this.applyCreativeSize(size);
    console.log(`Rozmiar kreatywu został zaktualizowany do: ${size}`);
  }

  /**
   * Pobiera wymiary viewport z uwzględnieniem różnych środowisk (iframe, mobile webview)
   */
  private getViewportDimensions(): { width: number; height: number } {
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Sprawdź czy jesteśmy w iframe
    if (window !== window.top) {
      try {
        // Spróbuj uzyskać wymiary z parent window (jeśli same-origin)
        const parentWidth = window.parent.innerWidth;
        const parentHeight = window.parent.innerHeight;
        if (parentWidth && parentHeight) {
          width = parentWidth;
          height = parentHeight;
        }
      } catch (e) {
        // Cross-origin iframe - użyj dostępnych wymiarów
        console.log('Cross-origin iframe detected, using available dimensions');
      }
    }

    // Dla mobile webview - sprawdź visual viewport API
    if ('visualViewport' in window && window.visualViewport) {
      width = window.visualViewport.width;
      height = window.visualViewport.height;
    }

    // Fallback dla starszych przeglądarek mobilnych
    if (document.documentElement.clientWidth && document.documentElement.clientHeight) {
      width = Math.max(width, document.documentElement.clientWidth);
      height = Math.max(height, document.documentElement.clientHeight);
    }

    return { width, height };
  }

  /**
   * Konfiguruje dynamiczne obserwowanie zmian rozmiaru
   */
  private setupDynamicResize(adContainer: HTMLElement): void {
    // Cleanup existing observers
    this.cleanupResizeObservers();

    // Setup ResizeObserver for modern browsers
    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver((entries) => {
        if (this.resizeTimeout) {
          clearTimeout(this.resizeTimeout);
        }

        this.resizeTimeout = window.setTimeout(() => {
          if (this.isDynamicSize) {
            const viewportDimensions = this.getViewportDimensions();
            this.updateContainerDimensions(adContainer, viewportDimensions.width, viewportDimensions.height);
          }
        }, 100); // Debounce resize events
      });

      // Observe document.documentElement for viewport changes
      this.resizeObserver.observe(document.documentElement);

      // Also observe body for additional safety
      if (document.body) {
        this.resizeObserver.observe(document.body);
      }
    }

    // Setup window resize listener as fallback
    const handleResize = () => {
      if (this.resizeTimeout) {
        clearTimeout(this.resizeTimeout);
      }

      this.resizeTimeout = window.setTimeout(() => {
        if (this.isDynamicSize) {
          const viewportDimensions = this.getViewportDimensions();
          this.updateContainerDimensions(adContainer, viewportDimensions.width, viewportDimensions.height);
        }
      }, 100);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    // Mobile-specific events
    if ('visualViewport' in window && window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize, { passive: true });
    }

    // iOS Safari specific handling for viewport changes
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
      window.addEventListener('scroll', () => {
        if (this.isDynamicSize) {
          const viewportDimensions = this.getViewportDimensions();
          this.updateContainerDimensions(adContainer, viewportDimensions.width, viewportDimensions.height);
        }
      }, { passive: true });
    }

    // Store reference to cleanup function
    (adContainer as any).__resizeHandler = handleResize;
  }

  /**
   * Aktualizuje wymiary kontenera
   */
  private updateContainerDimensions(adContainer: HTMLElement, width: number, height: number): void {
    document.documentElement.style.setProperty('--ad-width', `${width}px`);
    document.documentElement.style.setProperty('--ad-height', `${height}px`);

    adContainer.style.width = `${width}px`;
    adContainer.style.height = `${height}px`;

    // Dla iframe - ustaw również wymiary body i html
    if (window !== window.top) {
      document.body.style.width = `${width}px`;
      document.body.style.height = `${height}px`;
      document.documentElement.style.width = `${width}px`;
      document.documentElement.style.height = `${height}px`;
    }

    console.log(`Container dimensions updated: ${width}x${height}px`);
  }

  /**
   * Czyści obserwatory resize
   */
  private cleanupResizeObservers(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = null;
    }

    // Remove event listeners
    const adContainer = document.querySelector('.ad-container') as HTMLElement;
    if (adContainer && (adContainer as any).__resizeHandler) {
      const handler = (adContainer as any).__resizeHandler;
      window.removeEventListener('resize', handler);
      window.removeEventListener('orientationchange', handler);

      if ('visualViewport' in window && window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handler);
      }

      window.removeEventListener('scroll', handler);
      delete (adContainer as any).__resizeHandler;
    }
  }

  /**
   * Cleanup method to be called when UIManager is destroyed
   */
  public destroy(): void {
    this.cleanupResizeObservers();
    this.removeHistoryButton();
    this.removeFiltersButton();
    this.removeCardsCounter();
  }

  // ============================================
  // Navigation Methods
  // ============================================

  private ensureCardsContainerExists(): void {
    if (!this.navigationContext) {
      console.error('Navigation context not set');
      return;
    }

    const adContainer = document.querySelector('.ad-container');
    if (!adContainer) {
      console.error('Ad container not found');
      return;
    }

    const currentContainer = this.navigationContext.getCardsContainer();
    if (!document.body.contains(currentContainer)) {
      const newCardsContainer = document.createElement('div');
      newCardsContainer.className = 'cards-container';
      newCardsContainer.id = 'cardsContainer';

      adContainer.insertBefore(newCardsContainer, adContainer.firstChild);

      this.navigationContext.setCardsContainer(newCardsContainer);

      const newCardManager = new CardManager(newCardsContainer);
      newCardManager.setUIManager(this);
      if (this.navigationContext.creation) {
        newCardManager.updateCreation(this.navigationContext.creation);
      }
      this.cardManager = newCardManager;
      this.navigationContext.setCardManager(newCardManager);
    }
  }

  private ensureButtonsContainerExists(): void {
    if (!this.navigationContext) {
      console.error('Navigation context not set');
      return;
    }

    const adContainer = document.querySelector('.ad-container');
    if (!adContainer) {
      console.error('Ad container not found');
      return;
    }

    let buttonsContainer = document.getElementById('buttonsContainer');
    if (!buttonsContainer) {
      buttonsContainer = document.createElement('div');
      buttonsContainer.className = 'buttons';
      buttonsContainer.id = 'buttonsContainer';

      adContainer.appendChild(buttonsContainer);

      if (this.navigationContext.creation) {
        const newButtonsManager = this.initButtons(this.navigationContext.creation) as VerticalEmojisButtons;
        this.updateButtonsVisibility(this.navigationContext.creation);
        // Setup event listeners so button clicks work
        this.setupEventListeners(this.navigationContext.swipeOptions);
        this.navigationContext.setButtonsManager(newButtonsManager);
      }
    }
  }

  private clearCardsFromDOM(): void {
    if (!this.navigationContext) return;

    const cardsContainer = this.navigationContext.getCardsContainer();
    const existingCards = cardsContainer.querySelectorAll('.card');
    existingCards.forEach(card => {
      card.remove();
    });
  }

  private updateDisplayedCards(): Card[] {
    if (!this.navigationContext) return [];

    const { cards, maxVisibleCards, getCurrentCardIndex } = this.navigationContext;
    const currentIndex = getCurrentCardIndex();
    return cards.slice(currentIndex, currentIndex + maxVisibleCards);
  }

  private renderDisplayedCards(displayedCards: Card[]): void {
    if (!this.navigationContext) return;

    const { creation, swipeOptions } = this.navigationContext;

    displayedCards.forEach((card, index) => {
      const cardElement = this.cardManager.renderCard(card, index, creation);
      this.addInteractionsToCard(cardElement, swipeOptions);

      if (index === 0 && card.id) {
        monitorManager.sendImpressionEvent(card.id);
      }
    });
  }

  private addInteractionsToCard(cardElement: HTMLElement, swipeOptions: SwipeOptions): void {
    this.cardManager.addCardInteractions(
      cardElement,
      swipeOptions,
      (card, diffX, diffY) => this.cardManager.handleDrag(card, diffX, diffY),
      (options, diffX, diffY) => this.cardManager.handleDragEnd(options, diffX, diffY)
    );
  }

  public resetCardsView(): void {
    this.clearCardsFromDOM();
    if (this.navigationContext) {
      this.navigationContext.setIsAnimating(false);
    }
  }

  public renderCardsFromIndex(cardIndex: number): void {
    if (!this.navigationContext) {
      console.error('Navigation context not set');
      return;
    }

    const { cards, setCurrentCardIndex } = this.navigationContext;

    if (cardIndex < 0 || cardIndex >= cards.length) {
      console.warn(`Invalid card index: ${cardIndex}. Must be between 0 and ${cards.length - 1}`);
      return;
    }

    setCurrentCardIndex(cardIndex);
    const displayedCards = this.updateDisplayedCards();
    this.renderDisplayedCards(displayedCards);

    this.interactionsEventBus.dispatchCardChanged({
      currentCard: cards[cardIndex],
      currentCardIndex: cardIndex,
      cards: cards
    });

    if (cards[cardIndex]?.id) {
      monitorManager.sendImpressionEvent(cards[cardIndex].id);
    }
  }

  public resetAppStateForCards(): void {
    this.stateManager.updateState({ noMoreCards: false });
  }

  public showSummaryView(): void {
    if (!this.navigationContext) {
      console.error('Navigation context not set');
      return;
    }

    this.clearCardsFromDOM();
    this.navigationContext.setCurrentCardIndex(this.navigationContext.cards.length);
    this.stateManager.updateState({ noMoreCards: true });
    this.hideButtons();
  }

  public navigateToCard(target: 'card' | 'summary', cardIndex: number = 0, clearHistory: boolean = false): void {
    if (!this.navigationContext) {
      console.error('Navigation context not set. Call setNavigationContext first.');
      return;
    }

    this.resetSummaryView();
    this.resetAppStateForCards();

    if (clearHistory) {
      this.stateManager.clearSwipeHistory();
    }

    this.ensureCardsContainerExists();
    this.ensureButtonsContainerExists();

    this.resetCardsView();

    if (target === 'summary') {
      this.showSummaryView();
      return;
    }
    if (target === 'card') {
      this.renderCardsFromIndex(cardIndex);
      this.showButtons();
    }
  }

}
