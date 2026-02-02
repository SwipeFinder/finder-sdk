import yesEmojiSrc from '../../../assets/emoji/regular/yes.svg';
import noEmojiSrc from '../../../assets/emoji/regular/no.svg';
import maybeEmojiSrc from '../../../assets/emoji/regular/maybe.svg';
import seenEmojiSrc from '../../../assets/emoji/regular/seen.svg';
import { Creation, SwipeDirection, StateSubscriber, AppState, StateManager } from '../../types';
import { CardList } from '../CardList/CardList';
import { Drawer, DrawerConfig } from './Drawer';

export class HistoryDrawer implements StateSubscriber {
  private drawer: Drawer;
  private stateManager: StateManager;
  private creation: Creation;
  private activeEmojiIndex: number = 0;
  private emojiButtons: HTMLElement[] = [];
  private emojiDirections: SwipeDirection[] = [];

  constructor(container: HTMLElement, stateManager: StateManager, creation: Creation) {
    this.stateManager = stateManager;
    this.creation = creation;

    // Konfiguracja dla history drawer
    const config: DrawerConfig = {
      height: '80%',
      className: 'drawer-history',
      showHandle: true,
      showCloseButton: true
    };

    this.drawer = new Drawer(container, config, creation);

    // Subskrybuj zmiany stanu
    this.stateManager.subscribe(this);
  }

  // Implementacja StateSubscriber
  public onStateUpdate(state: AppState): void {
    // Jeśli drawer jest otwarty i historia się zmieniła, odśwież zawartość
    if (this.drawer.isVisible()) {
      this.renderContentForActiveEmoji();
    }
  }

  public open(): void {
    // Renderuj drawer
    this.drawer.render();

    // Stwórz zawartość z emoji
    this.createHistoryContent();

    // Otwórz drawer
    this.drawer.open();

    // Upewnij się, że zawartość dla aktywnej emoji zostanie wyrenderowana
    this.renderContentForActiveEmoji();
  }

  private createHistoryContent(): void {
    const container = document.createElement('div');
    container.className = 'history-drawer-content';

    // Dodaj poziome emoji
    this.createHorizontalEmojis(container);

    // Ustaw zawartość w drawer
    this.drawer.setContent(container);
  }

  private createHorizontalEmojis(container: HTMLElement): void {
    // Stwórz kontener dla emoji
    const emojisContainer = document.createElement('div');
    emojisContainer.className = 'drawer-emojis-container';

    // Pobierz opcje swipe z konfiguracji creation
    const swipeOptions = this.creation.swipeOptions;

    // Mapuj kierunki swipe na akcje emoji
    const emojiConfig = [
      {
        direction: 'right' as SwipeDirection,
        config: swipeOptions.right,
        action: 'like',
        icon: yesEmojiSrc
      },
      {
        direction: 'left' as SwipeDirection,
        config: swipeOptions.left,
        action: 'dislike',
        icon: noEmojiSrc
      },
      {
        direction: 'up' as SwipeDirection,
        config: swipeOptions.up,
        action: 'maybe',
        icon: maybeEmojiSrc
      },
      {
        direction: 'down' as SwipeDirection,
        config: swipeOptions.down,
        action: 'seen',
        icon: seenEmojiSrc
      }
    ];

    // Wyczyść tablice
    this.emojiButtons = [];
    this.emojiDirections = [];

    // Renderuj tylko włączone opcje
    let buttonIndex = 0;
    emojiConfig.forEach(item => {
      if (item.config.enabled) {
        // Stwórz kontener dla emoji item (przycisk + etykieta)
        const emojiItem = document.createElement('div');
        emojiItem.className = 'drawer-emoji-item';

        // Stwórz przycisk emoji
        const emojiButton = document.createElement('div');
        emojiButton.className = `drawer-emoji-button drawer-emoji-${item.action}`;

        // Dodaj ikonę
        const icon = document.createElement('img');
        icon.src = item.icon;
        icon.alt = item.config.label;
        icon.className = 'drawer-emoji-icon';

        // Dodaj label
        const label = document.createElement('span');
        label.className = 'drawer-emoji-label';
        label.textContent = item.config.label;

        // Dodaj event listener dla kliknięcia
        const currentIndex = buttonIndex;
        emojiButton.addEventListener('click', () => {
          this.setActiveEmoji(currentIndex);
        });

        // Ustaw pierwszy przycisk jako aktywny
        if (buttonIndex === 0) {
          emojiItem.classList.add('active');
          emojiButton.classList.add('active');
        }

        // Złóż strukturę
        emojiButton.appendChild(icon);
        emojiItem.appendChild(emojiButton);
        emojiItem.appendChild(label);
        emojisContainer.appendChild(emojiItem);

        // Dodaj do tablic
        this.emojiButtons.push(emojiButton);
        this.emojiDirections.push(item.direction);
        buttonIndex++;
      }
    });

    container.appendChild(emojisContainer);

    // Renderuj zawartość dla pierwszej aktywnej emoji
    this.renderContentForActiveEmoji();
  }

  private setActiveEmoji(index: number): void {
    // Usuń aktywny stan ze wszystkich emoji
    this.emojiButtons.forEach((button) => {
      const item = button.parentElement;
      if (item) {
        item.classList.remove('active');
        button.classList.remove('active');
      }
    });

    // Ustaw nowy aktywny emoji
    if (this.emojiButtons[index]) {
      const activeButton = this.emojiButtons[index];
      const activeItem = activeButton.parentElement;

      if (activeItem) {
        activeItem.classList.add('active');
        activeButton.classList.add('active');
      }

      this.activeEmojiIndex = index;

      // Renderuj zawartość dla nowej aktywnej emoji
      this.renderContentForActiveEmoji();
    }
  }

  private renderContentForActiveEmoji(): void {
    const activeDirection = this.emojiDirections[this.activeEmojiIndex];
    if (!activeDirection) return;

    // Pobierz historię z AppStateManager i filtruj karty dla aktywnego kierunku
    const state = this.stateManager.getState();
    const cardsForDirection = state.swipeHistory.filter(item => item.direction === activeDirection);

    let content: HTMLElement;
    if (cardsForDirection.length === 0) {
      content = this.renderEmptyState(activeDirection);
    } else {
      // Sortuj karty według timestamp (najnowsze pierwsze)
      const sortedCards = [...cardsForDirection].sort((a, b) => b.timestamp - a.timestamp);
      content = this.renderCardsForDirection(sortedCards);
    }

    // Znajdź kontener zawartości i zaktualizuj tylko sekcję z kartami
    const drawerElement = this.drawer.getDrawerElement();
    if (drawerElement) {
      const existingCardsContent = drawerElement.querySelector('.history-cards-content');
      if (existingCardsContent) {
        existingCardsContent.remove();
      }

      const drawerContent = drawerElement.querySelector('.drawer-content');
      if (drawerContent) {
        drawerContent.appendChild(content);
      }
    }
  }

  private renderEmptyState(direction: SwipeDirection): HTMLElement {
    const container = document.createElement('div');
    container.className = 'history-cards-content';
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: rgba(0, 0, 0, 0.6);">
        <h3 style="margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">No cards yet</h3>
      </div>
    `;
    return container;
  }

  private renderCardsForDirection(cards: any[]): HTMLElement {
    const container = document.createElement('div');
    container.className = 'history-cards-content';
    container.innerHTML = CardList.render(cards, {
      clickable: true,
      padding: '0',
      cardStyle: 'drawer'
    });

    // Dodaj obsługę kliknięć
    CardList.addClickHandlers(container);

    return container;
  }

  public close(): void {
    this.drawer.close();
  }

  public remove(): void {
    // Anuluj subskrypcję przed usunięciem
    this.stateManager.unsubscribe(this);
    this.drawer.remove();
  }

  public onClose(callback: () => void): void {
    this.drawer.onClose(callback);
  }

  public isVisible(): boolean {
    return this.drawer.isVisible();
  }
}
