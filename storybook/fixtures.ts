import { Card } from '../src/types/card';
import { Category } from '../src/types/category';
import {
  FinderUIConfig,
  FiltersUIConfig,
  HistoryUIConfig,
  NavigationUIConfig,
  SummaryUIConfig,
  VolumeControlUIConfig,
} from '../src/types/FeedUIConfig';
import { SwipeHistoryEntry } from '../src/types/swipe';

export const sampleCategories: Category[] = [
  { id: 'fashion', name: 'Fashion' },
  { id: 'tech', name: 'Tech' },
  { id: 'home', name: 'Home' },
];

export const sampleCards: Card[] = [
  { id: '1', type: 'image', title: 'Card 1', imageUrl: 'https://picsum.photos/300/600?random=1', url: 'https://example.com/1', position: 1, categoryIds: ['fashion'] },
  { id: '2', type: 'image', title: 'Card 2', imageUrl: 'https://picsum.photos/300/600?random=2', url: 'https://example.com/2', position: 2, categoryIds: ['tech'] },
  {
    id: '3',
    type: 'video',
    title: 'Card 3 - Video',
    videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/3',
    position: 3,
    categoryIds: ['fashion'],
  },
  { id: '4', type: 'image', title: 'Card 4', imageUrl: 'https://picsum.photos/300/600?random=4', url: 'https://example.com/4', position: 4, categoryIds: ['home'] },
  { id: '5', type: 'image', title: 'Card 5', imageUrl: 'https://picsum.photos/300/600?random=5', url: 'https://example.com/5', position: 5, categoryIds: ['tech'] },
  { id: '6', type: 'article', title: 'Article Card', imageUrl: 'https://picsum.photos/300/600?random=6', description: 'This is a short description text for the article card.', url: 'https://example.com/6', position: 6, categoryIds: ['tech'] },
];

export const defaultFeedUIConfig: FinderUIConfig = {
  initialVolume: 0.5,
  volumeControl: { enabled: true, size: 40, position: 'top-right', volumeControl: true },
  summary: {
    enabled: true,
    endCardType: 'list',
    explanationVisible: true,
    explanationTexts: { right: 'Liked', left: 'Passed', up: 'Saved', down: 'Seen' },
    tabsBackgroundColor: '#f5f5f5',
    tabsBorderColor: '#e0e0e0',
    cardItemBackgroundColor: '#F2F2F2',
    cardItemTextColor: '#181818',
    contentBackgroundColor: '#ffffff',
    className: '',
  },
  history: {
    enabled: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    tooltipText: 'View your swipe history',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 3000,
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    drawerHeight: 70,
    drawerMaxHeight: 90,
    drawerCloseButtonText: 'Close',
    drawerItemBackgroundColor: '#F2F2F2',
    drawerItemTextColor: '#181818',
    drawerContentBackgroundColor: '#ffffff',
    drawerTabsBackgroundColor: '#f5f5f5',
    drawerTabsBorderColor: '#e0e0e0',
    drawerEndCardType: 'list',
  },
  filters: {
    enabled: true,
    buttonText: 'Filters',
    buttonColor: '#415c77',
    buttonLeftPosition: 50,
    buttonBottomPosition: 12,
    iconSize: 16,
    textColor: '#FFFFFF',
    showIcon: true,
    drawerCloseButtonText: 'Close',
    drawerCategoriesTitle: 'Categories',
  },
  cardsCounter: { enabled: true, text: 'Cards', textSize: 12, positionBottom: 95, positionLeft: 5 },
  logo: { enabled: true, url: 'https://picsum.photos/100/100?random=logo', size: 72, positionY: 10, positionX: 85, autoHideTimeout: 0 },
  navigation: {
    type: 'vertical-emojis',
    options: {
      right: { enabled: true, gesture: true, label: 'LIKE' },
      left: { enabled: true, gesture: true, label: 'NOPE' },
      up: { enabled: true, gesture: true, label: 'SAVE' },
      down: { enabled: true, gesture: true, label: 'SEEN' },
    },
    size: 50,
    backgroundColor: '#FFFFFF',
    textColor: '#000000',
    textSize: 12,
    buttonsSpread: 100,
    positionRight: 8,
    positionTop: 50
  },
  tutorial: {
    enabled: true,
    size: 150,
    color: '#FFFFFF',
    opacity: 80,
    verticalPosition: 50,
  },
  navigationDemoTooltip: {
    enabled: true,
    text: 'Try swiping',
    textColor: '#111111',
    textSize: 12,
    backgroundColor: '#ffffff',
    timeout: 3000,
    keep: false,
    pointsToButtons: true,
    bottomOffset: 16,
  },
  card: {
    title: { enabled: true, textSize: 22, positionBottom: 16 },
    description: { enabled: true, textSize: 14 },
    gradient: { type: 'bottom', color: 'linear-gradient(180deg, rgba(0,0,0,0) 20%, rgba(0,0,0,0.7) 100%)' },
  },
};

export const defaultHistoryUIConfig: HistoryUIConfig = defaultFeedUIConfig.history;
export const defaultNavigationUIConfig: NavigationUIConfig = defaultFeedUIConfig.navigation;
export const defaultSummaryUIConfig: SummaryUIConfig = defaultFeedUIConfig.summary;
export const defaultFiltersUIConfig: FiltersUIConfig = defaultFeedUIConfig.filters;
export const defaultVolumeControlUIConfig: VolumeControlUIConfig = defaultFeedUIConfig.volumeControl;
export const defaultLogoUIConfig = defaultFeedUIConfig.logo;
export const defaultCardsCounterUIConfig = defaultFeedUIConfig.cardsCounter;
export const defaultCardUIConfig = defaultFeedUIConfig.card;

export const sampleSwipeHistory: SwipeHistoryEntry[] = [
  { direction: 'right', card: sampleCards[0], timestamp: Date.now() - 5000 },
  { direction: 'left', card: sampleCards[1], timestamp: Date.now() - 4000 },
  { direction: 'up', card: sampleCards[2], timestamp: Date.now() - 3000 },
  { direction: 'down', card: sampleCards[3], timestamp: Date.now() - 2000 },
  { direction: 'right', card: sampleCards[4], timestamp: Date.now() - 1000 },
];