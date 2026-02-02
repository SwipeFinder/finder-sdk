import { Creation, StateSubscriber, AppState, StateManager, SwipeDirection, SummaryTabExplainationText } from './types';
import { monitorManager } from './monitorManager';
import { CardList } from './components/CardList/CardList';

// Importujemy pliki SVG bezpośrednio
import yesEmojiSrc from '../assets/emoji/regular/yes.svg';
import noEmojiSrc from '../assets/emoji/regular/no.svg';
import maybeEmojiSrc from '../assets/emoji/regular/maybe.svg';
import seenEmojiSrc from '../assets/emoji/regular/seen.svg';

export class SummaryManager implements StateSubscriber {
  private container: HTMLElement;
  private creation: Creation | null = null;
  private tabsContainer: HTMLElement | null = null;
  private contentContainer: HTMLElement | null = null;
  private stateManager: StateManager;
  private shareButton: HTMLElement | null = null;
  private isDisplayed: boolean = false;
  private activeTabKey: SwipeDirection | null = null;
  
  // Cache dla emojis, żeby uniknąć powtarzających się operacji
  private readonly emojiCache: {[key in SwipeDirection]: string} = {
    'right': yesEmojiSrc,
    'left': noEmojiSrc,
    'up': maybeEmojiSrc,
    'down': seenEmojiSrc
  };

  constructor(container: HTMLElement, stateManager: StateManager, creation: Creation) {
    this.container = container;
    this.stateManager = stateManager;
    this.creation = creation;
    this.stateManager.subscribe(this);
  }

  public onStateUpdate(state: AppState): void {
    if (state.noMoreCards) {
      this.isDisplayed = true;
      this.showSummary();
    }
  }

  /**
   * Sets the creation data
   */
  public updateCreation(creation: Creation): void {
    this.creation = creation;
    if (this.isDisplayed) {
      this.showSummary();
      this.activeTabKey && this.activateTab(this.activeTabKey);

    }
  }

  /**
   * Displays the swipe summary
   */
  public showSummary(): void {
    if (!this.creation) return;

    // Używamy DocumentFragment dla wydajniejszego renderowania
    const fragment = document.createDocumentFragment();
    // Tworzymy kontenery dla zakładek i treści
    this.tabsContainer = document.createElement('div');
    this.tabsContainer.className = 'summary-tabs';

    this.contentContainer = document.createElement('div');
    this.contentContainer.className = 'summary-content';

    fragment.appendChild(this.tabsContainer);
    fragment.appendChild(this.contentContainer);

    this.renderTabs(this.tabsContainer, this.contentContainer);

    this.container.textContent = '';

    this.container.appendChild(fragment);
    this.showShareButton();
    this.container.classList.add('summary-container');  
  }

  private showShareButton(): void {
    this.shareButton = document.createElement('button');
    this.shareButton.className = 'summary-share-button-fixed';
    this.shareButton.setAttribute('aria-label', 'Share');
    this.shareButton.textContent = 'share';

    this.shareButton.addEventListener('click', () => this.handleShareClick());

    this.container.appendChild(this.shareButton);
  }

  private removeShareButton(): void {
    if (this.shareButton) {
      this.shareButton.remove();
      this.shareButton = null;
    }
  }

  private renderTabs(tabsContainer: HTMLElement, contentContainer: HTMLElement): void {
    if (!this.creation) return;

    const swipeOptions = this.creation.swipeOptions;
    const availableOptions = [
      { key: 'right' as SwipeDirection, config: swipeOptions.right },
      { key: 'up' as SwipeDirection, config: swipeOptions.up },
      { key: 'down' as SwipeDirection, config: swipeOptions.down },
      { key: 'left' as SwipeDirection, config: swipeOptions.left }
    ].filter(option => option.config.enabled);

    // Jeśli nie ma aktywnych opcji, zwracamy
    if (availableOptions.length === 0) return;

    // Używamy DocumentFragment dla wydajniejszego renderowania
    const tabsFragment = document.createDocumentFragment();
    const contentFragment = document.createDocumentFragment();

    // Obliczamy szerokość dla każdej zakładki
    const tabWidth = 100 / availableOptions.length;

    // Tworzymy zakładki i panele treści
    availableOptions.forEach((option, index) => {
      // Tworzymy zakładkę
      const tab = this.createTab(option.key, option.config.label, index === 0, tabWidth);

      // Tworzymy panel treści
      const panel = this.createPanel(option.key, index === 0);

      // Dodajemy zakładkę i panel do fragmentów
      tabsFragment.appendChild(tab);
      contentFragment.appendChild(panel);

      // Dodajemy nasłuchiwanie kliknięcia do zakładki
      tab.addEventListener('click', () => this.activateTab(option.key));
    });

    // Dodajemy fragmenty do kontenerów
    tabsContainer.appendChild(tabsFragment);
    contentContainer.appendChild(contentFragment);

    // Dodajemy globalny listener dla kliknięć w karty
    this.addGlobalCardClickListener();
  }

  /**
   * Creates a tab element
   */
  private createTab(key: SwipeDirection, label: string, isActive: boolean, widthPercent: number): HTMLElement {
    const tab = document.createElement('div');
    tab.className = 'summary-tab';
    if (isActive) tab.classList.add('active');
    tab.setAttribute('data-tab', key);

    // Ustawienie równej szerokości dla każdej zakładki
    tab.style.width = `${widthPercent}%`;
    tab.style.boxSizing = 'border-box';

    // Tworzymy kontener dla emoji item (przycisk + etykieta) - taki sam jak w Drawer
    const emojiItem = document.createElement('div');
    emojiItem.className = 'summary-emoji-item';
    if (isActive) emojiItem.classList.add('active');

    // Tworzymy przycisk emoji - taki sam jak w Drawer
    const emojiButton = document.createElement('div');
    emojiButton.className = `summary-emoji-button summary-emoji-${this.getActionName(key)}`;
    if (isActive) emojiButton.classList.add('active');

    // Dodajemy ikonę emoji
    const iconImg = document.createElement('img');
    iconImg.src = this.getEmojiSrc(key);
    iconImg.alt = label;
    iconImg.className = 'summary-emoji-icon';

    // Dodajemy etykietę
    const emojiLabel = document.createElement('span');
    emojiLabel.className = 'summary-emoji-label';
    emojiLabel.textContent = label;

    // Składamy strukturę
    emojiButton.appendChild(iconImg);
    emojiItem.appendChild(emojiButton);
    emojiItem.appendChild(emojiLabel);
    tab.appendChild(emojiItem);

    return tab;
  }

  /**
   * Creates a panel element
   */
  private createPanel(key: SwipeDirection, isActive: boolean): HTMLElement {
    const panel = document.createElement('div');
    panel.className = 'summary-panel';
    if (isActive) panel.classList.add('active');

    panel.setAttribute('data-panel', key);

    // Renderujemy karty dla danego kierunku
    const cardsForDirection = this.stateManager.getCardsByDirection(key);

    if (cardsForDirection.length === 0) {
      // Pokazujemy komunikat w stylu Drawer, gdy nie ma kart
      panel.innerHTML = this.renderEmptyState();
    } else {
      // Renderujemy karty w stylu Drawer
      panel.appendChild(this.createExplaination(key));
      panel.appendChild(this.createCardList(cardsForDirection));
    }

    return panel;
  }

  private createExplaination(key: SwipeDirection): HTMLElement {
    const explaination = document.createElement('div');
    explaination.classList.add('summary-explaination');
    explaination.classList.add(`summary-explaination-${key}`);
    const summaryTextKey: SummaryTabExplainationText = `summaryTabOption${key.charAt(0).toUpperCase() + key.slice(1)}ExplainationText` as SummaryTabExplainationText;
    explaination.innerText = (this.creation?.[summaryTextKey] ?? '').replace(/\\A/g, '\n');
    return explaination;
  }

  /**
   * Creates a card list container using CardList component or grid layout
   */
  private createCardList(cards: any[]): HTMLElement {
    const container = document.createElement('div');

    // Sprawdzamy typ wyświetlania końcowego z creation
    const endCardType = this.creation?.endCardType || 'list';

    if (endCardType === 'grid') {
      container.innerHTML = this.renderGridCards(cards);
    } else {
      container.innerHTML = CardList.render(cards, {
        clickable: true,
        padding: '20px',
        cardStyle: 'summary'
      });
    }

    return container;
  }

  /**
   * Renders cards in grid layout (only images in two columns)
   */
  private renderGridCards(cards: any[]): string {
    const cardsHtml = cards.map(item => {
      // Handle different data structures - sometimes card is direct, sometimes nested
      const card = item.card || item;

      // Skip if card doesn't exist
      if (!card) {
        return '';
      }

      const imageUrl = card.type === 'image' ? card.image : card.summaryImage ?? card.videoThumbnail;

      return `
        <div class="summary-grid-item clickable" 
             data-card-id="${card.id || ''}"
             data-card-url="${card.url || ''}"
             data-card-position="${card.position || ''}">
          ${imageUrl ? `
            <img src="${imageUrl}" 
                 class="grid-item__image"
                 alt="Card image" />
          ` : `
            <div class="grid-item__placeholder">No image</div>
          `}
        </div>
      `;
    }).filter(html => html !== '').join(''); // Filter out empty strings

    return `
      <div class="summary-grid-container">
        ${cardsHtml}
      </div>
    `;
  }

  /**
   * Adds global click listener for all cards using event delegation
   */
  private addGlobalCardClickListener(): void {
    // Usuń poprzedni listener jeśli istnieje
    if (this.contentContainer) {
      this.contentContainer.removeEventListener('click', this.handleCardClickEvent);
      this.contentContainer.addEventListener('click', this.handleCardClickEvent);
    }
  }

  /**
   * Handle card click event for all panels
   */
  private handleCardClickEvent = (event: Event): void => {
    const target = event.target as HTMLElement;
    const cardElement = target.closest('.summary-card-item, .summary-grid-item');

    if (cardElement) {
      const panel = cardElement.closest('.summary-panel') as HTMLElement;
      const direction = panel?.getAttribute('data-panel') as SwipeDirection;

      if (direction) {
        const cardsForDirection = this.stateManager.getCardsByDirection(direction);

        // Dla grid używamy innego selektora
        const isGridItem = cardElement.classList.contains('summary-grid-item');
        const selector = isGridItem ? '.summary-grid-item' : '.summary-card-item';
        const cardIndex = Array.from(panel.querySelectorAll(selector)).indexOf(cardElement);

        if (cardIndex >= 0 && cardIndex < cardsForDirection.length) {
          const card = cardsForDirection[cardIndex];
          this.handleCardClick(card.id, card.url, card.position);
        }
      }
    }
  }

  /**
   * Renders empty state for direction - identical to Drawer
   */
  private renderEmptyState(): string {
    return `
      <div class="summary-empty-state">
        <h3 class="summary-empty-state-text">No cards</h3>
      </div>
    `;
  }

  /**
   * Handles card click - separated method for proper event handling
   */
  private handleCardClick(cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined): void {
    // Wysyłamy event monitorujący przed ewentualnym otwarciem linku
    if (cardId) {
      monitorManager.sendClickEvent(cardId);
    }

    if (cardPosition && window[`clickTag${cardPosition}`]) {
      window.open(window[`clickTag${cardPosition}`], '_blank');
    } else if(cardUrl) {
      window.open(cardUrl, '_blank');
    }
  }

  /**
   * Maps swipe direction to action name for CSS classes
   */
  private getActionName(direction: SwipeDirection): string {
    const actionMap: {[key in SwipeDirection]: string} = {
      'right': 'like',
      'left': 'dislike',
      'up': 'maybe',
      'down': 'seen'
    };
    return actionMap[direction];
  }

  /**
   * Activates the tab with the given key
   */
  private activateTab(tabKey: SwipeDirection): void {
    if (!this.tabsContainer || !this.contentContainer) return;
    this.activeTabKey = tabKey;

    // Deaktywujemy wszystkie zakładki i panele
    const tabs = this.tabsContainer.querySelectorAll('.summary-tab');
    const panels = this.contentContainer.querySelectorAll('.summary-panel');

    tabs.forEach(tab => {
      tab.classList.remove('active');

      // Usuwamy aktywne klasy z emoji items i buttons
      const emojiItem = tab.querySelector('.summary-emoji-item');
      const emojiButton = tab.querySelector('.summary-emoji-button');
      if (emojiItem) emojiItem.classList.remove('active');
      if (emojiButton) emojiButton.classList.remove('active');
    });

    panels.forEach(panel => panel.classList.remove('active'));

    // Aktywujemy wybraną zakładkę i panel
    const selectedTab = this.tabsContainer.querySelector(`[data-tab="${tabKey}"]`) as HTMLElement;
    const selectedPanel = this.contentContainer.querySelector(`[data-panel="${tabKey}"]`);

    if (selectedTab) {
      selectedTab.classList.add('active');

      // Dodajemy aktywne klasy do emoji items i buttons
      const emojiItem = selectedTab.querySelector('.summary-emoji-item');
      const emojiButton = selectedTab.querySelector('.summary-emoji-button');
      if (emojiItem) emojiItem.classList.add('active');
      if (emojiButton) emojiButton.classList.add('active');
    }

    if (selectedPanel && selectedPanel instanceof HTMLElement) {
      selectedPanel.classList.add('active');

      const cardsForDirection = this.stateManager.getCardsByDirection(tabKey);
      if (cardsForDirection.length === 0) {
        selectedPanel.innerHTML = this.renderEmptyState();
      } else {
        selectedPanel.innerHTML = '';
        selectedPanel.appendChild(this.createExplaination(tabKey));
        selectedPanel.appendChild(this.createCardList(cardsForDirection));
      }
    }
  }

  /**
   * Returns the path to the appropriate emoji SVG file based on direction
   */
  private getEmojiSrc(direction: SwipeDirection): string {
    // Używamy zbuforowanych ścieżek emoji
    return this.emojiCache[direction] || '';
  }

  /**
   * Obsługuje kliknięcie w przycisk Share
   */
  private handleShareClick(): void {
    const sessionId = monitorManager.getSessionId();
    const creativeId = this.creation?._id || '';
    const backendUrl = window.SWIPEFINDER_BACKEND_URL || 'http://localhost:3000';

    // Pobierz karty przesunięte w kierunku right (like) i up (maybe)
    const rightCards = this.stateManager.getCardsByDirection('right');
    const upCards = this.stateManager.getCardsByDirection('up');

    // Wyciągnij ID kart dla każdego kierunku osobno
    const rightCardIds = rightCards
      .map(card => card.id)
      .filter(id => id !== undefined && id !== null && id !== '');

    const upCardIds = upCards
      .map(card => card.id)
      .filter(id => id !== undefined && id !== null && id !== '');

    // Utwórz obiekt z danymi
    const data = {
      right: rightCardIds,
      up: upCardIds
    };

    // Konwertuj obiekt do JSON, a następnie zakoduj w base64
    const jsonString = JSON.stringify(data);
    const base64Data = btoa(jsonString);

    // Buduj URL z parametrami session, creative i data
    const shareUrl = `${backendUrl}/share?session=${sessionId}&creative=${creativeId}&data=${encodeURIComponent(base64Data)}`;

    window.open(shareUrl, '_blank');
  }

  /**
   * Usuwa SummaryManager i anuluje subskrypcję do AppStateManager
   */
  public remove(): void {
    this.stateManager.unsubscribe(this);
    this.removeShareButton();
    this.container.textContent = '';
    this.container.classList.remove('summary-container');
  }

  public resetDisplayState(): void {
    // Only clear container if summary was actually displayed
    if (this.isDisplayed) {
      this.removeShareButton();
      this.container.textContent = '';
      this.container.classList.remove('summary-container');
    }
    this.isDisplayed = false;
    this.activeTabKey = null;
  }

  public getIsDisplayed(): boolean {
    return this.isDisplayed;
  }
}
