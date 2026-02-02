import { Card, Creation, SwipeOptions } from './lib/types';
import { CardManager } from './lib/cardManager';
import { DataService } from './lib/dataService';
import { UIManager } from './lib/uiManager';
import { CreatorManager } from './lib/creatorManager';
import { VerticalEmojisButtons } from './lib/buttons/vertical-emojis';
import { monitorManager } from './lib/monitorManager';
import { AppStateManager } from './lib/appStateManager';
import { VideoCard } from './lib/cards/video-card';
import { InteractionsEventBus } from './lib/InteractionsEventBus';
import { TouchDetectionService } from './lib/debug/touchDetectionService';
import { TouchStatsDisplay } from './lib/debug/touchStatsDisplay';

class SwipeFinderAd {
  private cards: Card[] = [];
  private allCards: Card[] = [];
  private creation: Creation | null = null;
  private displayedCards: Card[] = [];
  private cardsContainer!: HTMLElement;
  private currentCardIndex: number = 0;
  private maxVisibleCards: number = 2;
  private swipeOptions: SwipeOptions;
  private isAnimating: boolean = false;
  private demoActive: boolean = true;
  private userHasInteracted: boolean = false;

  // Inicjalizacja klas pomocniczych
  private cardManager!: CardManager;
  private dataService: DataService = new DataService();
  public uiManager!: UIManager;
  private creatorManager!: CreatorManager;
  private buttonsManager!: VerticalEmojisButtons;
  private appStateManager: AppStateManager = new AppStateManager();
  private interactionsEventBus: InteractionsEventBus = new InteractionsEventBus();

  // Wygeneruj funkcje swipe tylko raz, używając closure
  private createSwipeHandler(direction: 'left' | 'right' | 'up' | 'down') {
    return () => {
      if (this.demoActive) {
        this.stopDemoMode();
      }

      const currentCard = this.cards[this.currentCardIndex];
      if (currentCard && currentCard.id) {
        monitorManager.sendSwipeEvent(currentCard.id, direction);
      }

      this.addCardToSwipeHistory(direction);

      // Ukryj tooltip CTA po pierwszym swipe użytkownika
      const swipeHistory = this.appStateManager.getState().swipeHistory;
      if (swipeHistory.length === 1) {
        // To był pierwszy swipe - ukryj tooltip
        this.uiManager.hideCtaText();

        // Wymuś uruchomienie dźwięku kart video jeśli istnieją
        if (VideoCard.hasVideoCards()) {
          // Jeśli karty były wyciszone, odcisz je po pierwszym swipe i jeśli auto unmute jest włączony
          if (!window.SWIPEFINDER_DISABLE_AUTO_UNMUTE && VideoCard.getMuteState()) {
            setTimeout(VideoCard.toggleMuteState, 500);
          }
        }
      }

      this.handleCardRemoved();

      VideoCard.iphoneBugWorkaround();
    };
  }

  constructor() {
    // Inicjalizacja opcji swipe'owania z reużywalnymi handlerami
    this.swipeOptions = {
      getCurrentCardIndex: () => this.currentCardIndex,
      onSwipeLeft: this.createSwipeHandler('left'),
      onSwipeRight: this.createSwipeHandler('right'),
      onSwipeUp: this.createSwipeHandler('up'),
      onSwipeDown: this.createSwipeHandler('down'),
      onCheckCards: () => { },
      onNoMoreCards: () => {
        this.appStateManager.updateState({
          noMoreCards: true
        });
        this.uiManager.hideButtons();
      },
      isAnimating: () => this.isAnimating,
      setAnimating: (value: boolean) => {
        this.isAnimating = value;
      }
    };

    // Inicjalizacja po załadowaniu DOM
    document.addEventListener('DOMContentLoaded', this.initializeElements.bind(this));
  }

  // Handler do zatrzymania trybu demo
  private stopDemoModeHandler = (): void => {
    this.stopDemoMode();
  }

  private async initializeApp(): Promise<void> {
    await this.dataService.loadCreative();
    this.allCards = this.dataService.getCards(); // Zapisz wszystkie karty
    this.cards = [...this.allCards]; // Zainicjuj z wszystkimi kartami
    this.creation = this.dataService.getCreative();
    if (!this.creation) {
      console.error('Creation data is not available');
      return;
    }

    // Przekaż kategorie do UIManager
    const categories = this.dataService.getCategories();
    this.uiManager.setCategories(categories);

    // Nie ustawiaj callback'u tutaj - FiltersButton jeszcze nie istnieje
    // Przeniesiemy to na koniec po utworzeniu wszystkich komponentów UI

    // Aktualizujemy referencję do creation w CreatorManager
    this.creatorManager.updateCreation(this.creation);

    // Inicjalizujemy nasłuchiwanie dla kreatora tylko jeśli jest włączone
    this.creatorManager.initializeCreatorListeners();

    // Inicjalizacja VideoCard z InteractionsEventBus
    VideoCard.initialize(this.interactionsEventBus);

    if (window.SWIPEFINDER_SHOW_TOUCH_STATS) {
      const touchDetectionService = new TouchDetectionService();
      touchDetectionService.initialize();
      new TouchStatsDisplay(touchDetectionService);
    }

    if (this.creation._id) {
      monitorManager.sendCreativeImpressionEvent();
    }

    // Inicjalizacja elementów UI
    this.uiManager.initCreativeSize(this.creation);
    this.uiManager.initLogo(this.creation);
    this.uiManager.initHistoryButton(this.creation);
    this.uiManager.initFiltersButton(this.creation);
    this.uiManager.initCtaText(this.creation);
    this.uiManager.initTooltipTextSize(this.creation);
    this.uiManager.initTooltipBackgroundColor(this.creation);
    this.uiManager.initInnerGradientColor(this.creation);
    this.buttonsManager = this.uiManager.initButtons(this.creation) as VerticalEmojisButtons;
    if (this.buttonsManager && this.cards.length > 0) {
      this.buttonsManager.showButtons();
    }
    this.uiManager.updateButtonsVisibility(this.creation);
    this.uiManager.updateCardButtonStyleVariables(this.creation);
    this.uiManager.updateSummaryStyleVariables(this.creation);
    this.uiManager.updateLocalHistoryStyleVariables(this.creation);
    this.uiManager.initCardsCounter(this.creation);
    this.uiManager.initSummaryManager(this.creation);

    // Teraz ustaw callback dla filtrów - po utworzeniu FiltersButton
    this.setupFiltersCallback();

    // Ustawienie rozmiaru przycisków emoji na podstawie wartości z creation
    if (this.creation.emojiButtonSize) {
      this.uiManager.updateEmojiButtonSize(this.creation.emojiButtonSize);
    }

    // Dodaj stały przycisk karty, który nie będzie się poruszał podczas swipe
    if (this.creation && this.creation.cardButtonText) {
      this.uiManager.createStaticCardButton(this.creation);
    }

    this.cardManager.updateCreation(this.creation);

    // Setup navigation context for UIManager
    this.setupNavigationContext();

    this.initActiveMode();
    setTimeout(() => this.startDemoMode(), 500);
  }

  // Metoda do uruchomienia trybu demo
  private startDemoMode(): void {
    const creation = this.dataService.getCreative();
    if (this.demoActive && creation && creation.activeModeStyle === 'side-arrows') {
      this.cardManager.startDemoAnimation();
      this.setupDemoModeEventListeners();
    }
  }

  // Metoda do zatrzymania trybu demo
  private stopDemoMode(): void {
    if (this.demoActive) {
      this.demoActive = false;
      this.cardManager.stopDemoAnimation();
      this.uiManager.hideCtaText();
      this.removeDemoModeEventListeners();

      // Ukryj logo jeśli hideLogoInActiveMode jest ustawione na true
      if (this.creation && this.creation.hideLogoInActiveMode) {
        this.uiManager.hideLogo(this.creation);
      }
    }
  }

  // Dodajemy nasłuchiwanie na interakcje użytkownika aby wyłączyć tryb demo
  private setupDemoModeEventListeners(): void {
    document.body.addEventListener('mousedown', this.stopDemoModeHandler);
    document.body.addEventListener('touchstart', this.stopDemoModeHandler);
    window.addEventListener('keydown', this.stopDemoModeHandler);
  }

  // Usuwamy nasłuchiwanie interakcji po wyłączeniu trybu demo
  private removeDemoModeEventListeners(): void {
    document.body.removeEventListener('mousedown', this.stopDemoModeHandler);
    document.body.removeEventListener('touchstart', this.stopDemoModeHandler);
    window.removeEventListener('keydown', this.stopDemoModeHandler);
  }

  // Inicjalizacja elementów UI
  private initializeElements(): void {
    this.cardsContainer = document.querySelector('.cards-container') as HTMLElement;
    this.cardManager = new CardManager(this.cardsContainer);
    this.uiManager = new UIManager(this.cardManager, this.appStateManager, this.interactionsEventBus);
    this.cardManager.setUIManager(this.uiManager);

    // Inicjalizacja CreatorManager
    this.creatorManager = new CreatorManager(this.creation, this.uiManager);

    // Inicjalizacja aplikacji po przygotowaniu elementów DOM
    this.initializeApp();
  }

  // Obsługuje usunięcie karty i dodanie nowej
  private handleCardRemoved(): void {
    this.currentCardIndex++;
    this.updateDisplayedCards();
    this.addNextCardIfNeeded();

    this.interactionsEventBus.dispatchCardChanged({
      currentCard: this.cards[this.currentCardIndex],
      currentCardIndex: this.currentCardIndex,
      cards: this.cards
    });
  }

  /**
   * Dodaje aktualnie widoczną kartę do historii przesunięć
   */
  private addCardToSwipeHistory(direction: 'left' | 'right' | 'up' | 'down'): void {
    const currentCard = this.cards[this.currentCardIndex];
    if (!currentCard) return;

    // Używaj AppStateManager jako centralnego źródła historii
    this.appStateManager.addSwipeToHistory(direction, currentCard);
  }


  // Aktualizuje tablicę wyświetlanych kart
  private updateDisplayedCards(): void {
    this.displayedCards = this.cards.slice(
      this.currentCardIndex,
      this.currentCardIndex + this.maxVisibleCards
    );
  }

  // Dodaje nową kartę jeśli to potrzebne
  private addNextCardIfNeeded(): void {
    const nextCardIndex = this.currentCardIndex + this.maxVisibleCards - 1;
    if (nextCardIndex < this.cards.length) {
      const nextCard = this.cards[nextCardIndex];
      const cardsInDOM = document.querySelectorAll('.card').length;
      const creation = this.dataService.getCreative();

      // Dodaj kolejną kartę tylko jeśli mamy mniej niż maxVisibleCards w DOM
      if (cardsInDOM <= this.maxVisibleCards) {
        const cardElement = this.cardManager.renderCard(nextCard, nextCardIndex, creation);
        this.addInteractionsToCard(cardElement);

        // Sprawdź czy dodana karta będzie na górze stosu
        if (cardsInDOM === 0 && nextCard.id) {
          monitorManager.sendImpressionEvent(nextCard.id);
        }
      }
    }
  }

  // Renderuje wszystkie karty na starcie
  private renderDisplayedCards(): void {
    const creation = this.dataService.getCreative();
    this.displayedCards.forEach((card, index) => {
      const cardElement = this.cardManager.renderCard(card, index, creation);
      this.addInteractionsToCard(cardElement);

      // Jeśli to pierwsza karta na stosie, wysyłamy event impression
      if (index === 0 && card.id) {
        monitorManager.sendImpressionEvent(card.id);
      }
    });
  }

  // Dodaje interakcje do karty
  private addInteractionsToCard(cardElement: HTMLElement): void {
    this.cardManager.addCardInteractions(
      cardElement,
      this.swipeOptions,
      (card, diffX, diffY) => this.cardManager.handleDrag(card, diffX, diffY),
      (options, diffX, diffY) => this.cardManager.handleDragEnd(options, diffX, diffY)
    );
  }

  // Inicjalizacja trybu aktywnego (standardowy widok kart)
  private initActiveMode(): void {
    this.updateDisplayedCards();
    this.renderDisplayedCards();

    this.interactionsEventBus.dispatchCardChanged({
      currentCard: this.cards[this.currentCardIndex],
      currentCardIndex: this.currentCardIndex,
      cards: this.cards
    });

    this.uiManager.setupEventListeners(this.swipeOptions);
    this.uiManager.showButtons();

    // Add global interaction listeners to track user interactions
    this.setupGlobalInteractionListeners();
  }

  // Setup global interaction listeners to track any user interaction
  private setupGlobalInteractionListeners(): void {
    const eventTypes = ['click', 'touchstart', 'mousedown', 'keydown', 'pointerenter', 'focusin'];

    const markUserInteraction = () => {
      if (!this.userHasInteracted) {
        this.userHasInteracted = true;

        // Remove all remaining listeners once interaction is detected
        eventTypes.forEach(eventType => {
          document.removeEventListener(eventType, markUserInteraction);
        });
      }
    };

    // Listen for various interaction types
    eventTypes.forEach(eventType => {
      document.addEventListener(eventType, markUserInteraction, { once: true });
    });
  }

  /**
   * Ustawia callback dla zmian filtrów
   */
  private setupFiltersCallback(): void {
    // Pobierz instancję FiltersButton z UIManager i ustaw callback
    if (this.uiManager && this.uiManager.getFiltersButton) {
      const filtersButton = this.uiManager.getFiltersButton();
      if (filtersButton) {
        filtersButton.setFilterChangeCallback((selectedCategories: string[]) => {
          this.handleFilterChange(selectedCategories);
        });
      }
    }
  }

  /**
   * Obsługuje zmianę filtrów kategorii
   */
  private handleFilterChange(selectedCategories: string[]): void {
    console.log('Filter change handled:', selectedCategories);

    // Filtruj karty na podstawie wybranych kategorii
    if (selectedCategories.length === 0) {
      // Jeśli nie ma wybranych kategorii, pokaż wszystkie karty
      this.cards = [...this.allCards];
    } else {
      // Filtruj karty według wybranych kategorii
      this.cards = this.allCards.filter(card => {
        return card.categoryId && selectedCategories.indexOf(card.categoryId) !== -1;
      });
    }

    // Update navigation context with new cards
    this.updateNavigationContextCards();

    // Resetuj indeks aktualnej karty
    this.currentCardIndex = 0;

    // Wyczyść istniejące karty z DOM
    this.clearCardsFromDOM();

    // Sprawdź czy są dostępne karty po filtrowaniu
    if (this.cards.length === 0) {
      this.showNoCardsMessage();
      this.uiManager.hideButtons();
    } else {
      // Renderuj nowe przefiltrowane karty
      this.updateDisplayedCards();
      this.renderDisplayedCards();
      this.uiManager.showButtons();

      // Wyślij event impression dla pierwszej karty
      if (this.cards[0] && this.cards[0].id) {
        monitorManager.sendImpressionEvent(this.cards[0].id);
      }
    }
  }

  /**
   * Usuwa wszystkie karty z DOM
   */
  private clearCardsFromDOM(): void {
    const existingCards = this.cardsContainer.querySelectorAll('.card');
    existingCards.forEach(card => {
      card.remove();
    });
  }

  /**
   * Wyświetla komunikat gdy brak kart po filtrowaniu
   */
  private showNoCardsMessage(): void {
    const noCardsMessage = document.createElement('div');
    noCardsMessage.className = 'no-cards-message';
    noCardsMessage.textContent = 'No cards available for selected categories';
    noCardsMessage.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      font-size: 16px;
      color: #666;
      padding: 20px;
    `;

    this.cardsContainer.appendChild(noCardsMessage);
  }

  private setupNavigationContext(): void {
    this.uiManager.setNavigationContext({
      cards: this.cards,
      creation: this.creation,
      swipeOptions: this.swipeOptions,
      maxVisibleCards: this.maxVisibleCards,
      getCurrentCardIndex: () => this.currentCardIndex,
      setCurrentCardIndex: (index: number) => { this.currentCardIndex = index; },
      setIsAnimating: (value: boolean) => { this.isAnimating = value; },
      getCardsContainer: () => this.cardsContainer,
      setCardsContainer: (container: HTMLElement) => { this.cardsContainer = container; },
      setCardManager: (cardManager: CardManager) => { 
        this.cardManager = cardManager;
        this.cardManager.setUIManager(this.uiManager);
      },
      setButtonsManager: (buttonsManager: VerticalEmojisButtons) => { this.buttonsManager = buttonsManager; }
    });
  }

  public updateNavigationContextCards(): void {
    if (this.uiManager) {
      this.setupNavigationContext();
    }
  }
}

new SwipeFinderAd();
