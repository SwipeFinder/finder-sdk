// Rozszerzony interfejs karty, aby obsługiwał zarówno karty z config.json jak i z API
export interface Card {
  // Pola dla kart typu "product" z API
  id?: string;
  type?: string;
  title?: string;
  url?: string;
  image?: string; // Primary image displayed on the card
  videoThumbnail?: string; // Thumbnail displayed before video is loaded
  summaryImage?: string; // Image displayed in the summary view
  video?: string; // URL do playlisty m3u8 dla kart wideo
  price?: number;
  currency?: string;
  position?: number;
  categoryId?: string; // Dodane pole dla kategorii karty
  displayLogo?: boolean; // Czy pokazywać logo gdy ta karta jest na górze (domyślnie true)
}

// Interfejs dla kategorii
export interface Category {
  _id: string;
  name: string;
}

// Interfejs dla konfiguracji opcji swipe
export interface SwipeOptionConfig {
  enabled: boolean;
  label: string;
  gesture: boolean;
}

// Interfejs dla tekstów w kreacji
export interface CreationTexts {
  _id: string;
  [key: string]: any;
}

export enum Mode {
  ACTIVE = 'active',
  ACTIVE_WITH_DEMO = 'active-with-demo',
}

export type CardTooltipSettings = {
  text: string;
  textColor?: string;
  backgroundColor?: string;
  textSize?: number;
  bottomOffset?: number;
  enabled: boolean;
}
// Interfejs dla kreacji reklamowej
export interface Creation {
  _id: string;
  name: string;
  type: string;
  bundleType?: string;
  tooltipBackgroundColor?: string;
  tooltipText?: string;
  assetTooltips?: Record<string, CardTooltipSettings>;
  tooltipTextSize?: number;
  tooltipTextColor: string;
  tooltipKeep?: boolean; // Jeśli true, nie ukrywaj tooltipa po pierwszym swipe
  tooltipBottomOffset?: number;
  defaultMode: Mode;
  swipeOptions: {
    right: SwipeOptionConfig;
    left: SwipeOptionConfig;
    up: SwipeOptionConfig;
    down: SwipeOptionConfig;
  };
  enableFilters: boolean;
  enableLocalHistory: boolean;
  enableSmallEmoji: boolean;
  size: string;
  localHistoryButtonColor: string;
  localHistoryButtonSize: number;
  localHistoryButtonPosition: number;
  localHistoryTooltipText?: string;
  localHistoryTooltipTimeout?: number;
  localHistoryTooltipTextSize?: number;
  localHistoryTooltipTextColor?: string;
  localHistoryTooltipBackgroundColor?: string;
  enableSwiping: boolean;
  swipedTooltipText: string;
  activeModeStyle: string;
  innerGradient: string;
  innerGradientColor: string;
  cardButtonText?: string;
  cardButtonUrl?: string;
  cardButtonPosition: number; // Pozycja przycisku w px od dołu
  cardButtonBackgroundColor: string;
  cardButtonBackgroundColorTransition: string;
  cardButtonTextColor: string;
  summaryTabsBackgroundColor: string;
  summaryTabsBorderColor: string;
  summaryCardItemBackgroundColor: string;
  summaryCardItemTextColor: string;
  summaryContentBackgroundColor: string;
  summaryTabExplainationVisible?: boolean;
  summaryTabOptionRightExplainationText?: string;
  summaryTabOptionLeftExplainationText?: string;
  summaryTabOptionUpExplainationText?: string;
  summaryTabOptionDownExplainationText?: string;
  cardButtonFontSize: number;
  enableCardsCounter: boolean;
  cardsCounterPosition: number;
  cardsCounterText: string;
  endCardTitle: string;
  endCardType: string;
  cardTitleSize: number;
  cardTitlePosition: number;
  emojiButtonSize: number;
  emojiButtonsVerticalPosition: number; // Pozycja przycisków emoji w px od góry
  emojiButtonsHorizontalPosition: number; // Pozycja przycisków emoji w px od prawej
  filtersPosition: number;
  filtersButtonColor?: string;
  filtersButtonPosition?: number;
  filtersButtonSide?: 'left' | 'middle' | 'right';
  texts: CreationTexts;
  createdAt: string;
  updatedAt: string;
  __v: number;
  hideLogoInActiveMode?: boolean;
  logoPositionX?: number; // Horizontal position as percentage (0-100)
  logoPositionY?: number; // Vertical position as percentage (0-100)
  logoSize?: number;
  logoUrl?: string;
}

export type SummaryTabExplainationText = 'summaryTabOptionRightExplainationText' | 'summaryTabOptionLeftExplainationText' | 'summaryTabOptionUpExplainationText' | 'summaryTabOptionDownExplainationText';
export type SummaryViewRerenderFields = 'endCardType' | SummaryTabExplainationText;
export type SummaryStyleVariables = 'summaryTabExplainationVisible' | 'summaryTabsBackgroundColor' | 'summaryTabsBorderColor' | 'summaryCardItemBackgroundColor' | 'summaryCardItemTextColor'
 | 'summaryContentBackgroundColor';
export type CardButtonStyleVariables = 'cardButtonPosition' | 'cardButtonBackgroundColor' | 'cardButtonBackgroundColorTransition' | 'cardButtonTextColor' | 'cardButtonFontSize';
export type LocalHistoryStyleVariables = 'localHistoryButtonColor' | 'localHistoryButtonSize' | 'localHistoryButtonPosition' | 'localHistoryTooltipText'
 | 'localHistoryTooltipTextSize' | 'localHistoryTooltipTextColor' | 'localHistoryTooltipBackgroundColor' | 'localHistoryTooltipTimeout';
export type CardsCounterStyleVariables = 'enableCardsCounter' | 'cardsCounterPosition' | 'cardsCounterText';
// Struktura konfiguracji
export interface Config {
  id: string;
  source: string;
  creation: Creation;
  cards: Card[];
}

// Struktura odpowiedzi API
export interface ApiResponse {
  creative: Creation;
  cards: Card[];
  categories?: Category[]; // Dodane pole categories
}

// Interfejs dla opcji swipe'owania
export interface SwipeOptions {
  getCurrentCardIndex: () => number;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSwipeUp: () => void;
  onSwipeDown: () => void;
  onCheckCards: () => void;
  onNoMoreCards: () => void;
  isAnimating: () => boolean;
  setAnimating: (value: boolean) => void;
}

// Interfejs dla historii swipe'ów - zunifikowany dla całej aplikacji
export interface SwipeHistoryEntry {
  direction: 'right' | 'left' | 'up' | 'down';
  card: Card;
  timestamp: number;
}

// Typ dla kierunków swipe'owania
export type SwipeDirection = 'right' | 'left' | 'up' | 'down';

// Interfejs dla wspóldzielonego stanu aplikacji
export interface AppState {
  swipeHistory: SwipeHistoryEntry[];
  currentCardIndex: number;
  isAnimating: boolean;
  demoActive: boolean;
  displayedCards: Card[];
  selectedCategories: string[];
  noMoreCards: boolean;
}

// Interfejs dla subskrypcji zmian stanu
export interface StateSubscriber {
  onStateUpdate(state: AppState): void;
}

// Interfejs dla managera stanu
export interface StateManager {
  getState(): AppState;
  updateState(partialState: Partial<AppState>): void;
  addSwipeToHistory(direction: SwipeDirection, card: Card): void;
  getCardsByDirection(direction: SwipeDirection): Card[];
  clearSwipeHistory(): void;
  subscribe(subscriber: StateSubscriber): void;
  unsubscribe(subscriber: StateSubscriber): void;
}

// Interfejs dla callback'u zmiany filtrów
export interface FilterChangeCallback {
  (selectedCategories: string[]): void;
}
