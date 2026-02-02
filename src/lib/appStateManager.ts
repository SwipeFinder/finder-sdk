import { AppState, StateManager, StateSubscriber, SwipeDirection, Card, SwipeHistoryEntry } from './types';

/**
 * Implementacja StateManager - wspóldzielonego stanu aplikacji
 * Centralne miejsce zarządzania stanem aplikacji, które może być używane przez różne komponenty
 */
export class AppStateManager implements StateManager {
  private state: AppState;
  private subscribers: StateSubscriber[] = [];

  constructor() {
    this.state = {
      swipeHistory: [],
      currentCardIndex: 0,
      isAnimating: false,
      demoActive: true,
      displayedCards: [],
      selectedCategories: [],
      noMoreCards: false
    };
  }

  /**
   * Zwraca kopię aktualnego stanu aplikacji
   */
  getState(): AppState {
    return { ...this.state }; // Zwracamy kopię stanu
  }

  /**
   * Aktualizuje stan aplikacji i powiadamia subskrybentów
   */
  updateState(partialState: Partial<AppState>): void {
    this.state = { ...this.state, ...partialState };
    this.notifySubscribers();
  }

  /**
   * Dodaje nowy swipe do historii i powiadamia subskrybentów
   */
  addSwipeToHistory(direction: SwipeDirection, card: Card): void {
    // Sprawdź, czy ta karta już istnieje w historii na podstawie id
    const existingEntryIndex = this.state.swipeHistory.findIndex(entry =>
      entry.card.id && card.id && entry.card.id === card.id
    );

    // Jeśli karta już istnieje, usuń poprzedni wpis
    if (existingEntryIndex !== -1) {
      this.state.swipeHistory.splice(existingEntryIndex, 1);
    }

    // Dodaj nowy wpis z aktualnym kierunkiem i timestamp
    const entry: SwipeHistoryEntry = {
      direction,
      card,
      timestamp: Date.now()
    };
    this.state.swipeHistory.push(entry);

    this.notifySubscribers();
  }

  /**
   * Zwraca karty dla określonego kierunku swipe
   */
  getCardsByDirection(direction: SwipeDirection): Card[] {
    return this.state.swipeHistory
      .filter(entry => entry.direction === direction)
      .map(entry => entry.card);
  }

  /**
   * Czyści historię swipe'ów
   */
  clearSwipeHistory(): void {
    this.state.swipeHistory = [];
    this.notifySubscribers();
  }

  /**
   * Subskrybuje komponent do zmian stanu
   */
  subscribe(subscriber: StateSubscriber): void {
    this.subscribers.push(subscriber);
  }

  /**
   * Anuluje subskrypcję komponentu
   */
  unsubscribe(subscriber: StateSubscriber): void {
    const index = this.subscribers.indexOf(subscriber);
    if (index > -1) {
      this.subscribers.splice(index, 1);
    }
  }

  /**
   * Powiadamia wszystkich subskrybentów o zmianach stanu
   */
  private notifySubscribers(): void {
    const currentState = this.getState();
    this.subscribers.forEach(subscriber => {
      subscriber.onStateUpdate(currentState);
    });
  }
}
