import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React from 'react';
import { InteractiveFeed, InteractiveFeedProps } from './InteractiveFeed';
import { Card } from '../../types/card';
import { Category } from '../../types/category';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import { DataProvider } from '../../contexts/DataContext';
import { AppStateProvider } from '../../contexts/AppStateContext';
import { UIProvider } from '../../contexts/UIContext';
import { MonitoringProvider } from '../../contexts/MonitoringContext';
import { DataService } from '../../services/DataService';
import { MonitorService } from '../../services/MonitorService';

class StoryDataService extends DataService {
  constructor(
    private readonly finder: FinderUIConfig,
    private readonly cards: Card[],
    private readonly categories: Category[]
  ) {
    super();
  }

  override async loadFinderFromApi() {
    return {
      finder: this.finder,
      cards: this.cards,
      categories: this.categories,
    };
  }
}

class StoryMonitorService extends MonitorService {
  override sendEvent(): void {
    // no-op in Storybook
  }
}

const sampleCards: Card[] = [
  { id: '1', type: 'image', title: 'Card 1', imageUrl: 'https://picsum.photos/300/600?random=1', position: 1, categoryIds: ['fashion'] },
  { id: '2', type: 'image', title: 'Card 2', imageUrl: 'https://picsum.photos/300/600?random=2', position: 2, categoryIds: ['tech'] },
  { id: '3', type: 'video', title: 'Card 3', videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg', position: 3, categoryIds: ['fashion'] },
  { id: '4', type: 'image', title: 'Card 4', imageUrl: 'https://picsum.photos/300/600?random=4', position: 4, categoryIds: ['home'] },
];

const sampleCategories: Category[] = [
  { id: 'fashion', name: 'Fashion' },
  { id: 'tech', name: 'Tech' },
  { id: 'home', name: 'Home' },
];

const baseFinderUIConfig: FinderUIConfig = {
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
    tooltipText: 'History',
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
  cardsCounter: {
    enabled: true,
    text: 'Cards',
    textSize: 12,
    positionBottom: 95,
    positionLeft: 5,
  },
  logo: {
    enabled: true,
    url: 'https://picsum.photos/100/100?random=logo',
    size: 72,
    positionX: 85,
    positionY: 10,
    autoHideTimeout: 0,
  },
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
    positionTop: 50,
  },
  navigationDemoTooltip: {
    enabled: true,
    text: 'Try swiping',
    textColor: '#111111',
    textSize: 12,
    backgroundColor: '#ffffff',
    timeout: 3000,
    keep: false,
    bottomOffset: 16,
  },
  card: {
    title: { enabled: true, textSize: 22, positionBottom: 16 },
    gradient: { type: 'bottom', color: 'linear-gradient(180deg, rgba(0,0,0,0) 20%, rgba(0,0,0,0.7) 100%)' },
  },
};

const StoryShell: React.FC<InteractiveFeedProps> = (props) => {
  const dataService = new StoryDataService(props.finderUiConfig, props.cards, props.categories ?? []);
  const monitorService = new StoryMonitorService();

  return (
    <div style={{ width: 300, height: 600, border: '1px solid #ccc', borderRadius: 8, overflow: 'hidden', position: 'relative' }}>
      <DataProvider
        dataService={dataService}
        finderId="storybook-finder"
        backendUrl="http://localhost"
        initialCards={props.cards}
        initialFinder={props.finderUiConfig}
        initialCategories={props.categories ?? []}
      >
        <AppStateProvider>
          <UIProvider>
            <MonitoringProvider monitorService={monitorService} finderId="storybook-finder">
              <InteractiveFeed {...props} />
            </MonitoringProvider>
          </UIProvider>
        </AppStateProvider>
      </DataProvider>
    </div>
  );
};

const baseArgs: InteractiveFeedProps = {
  cards: sampleCards,
  categories: sampleCategories,
  finderUiConfig: baseFinderUIConfig,
  currentCardIndex: 0,
  setCurrentCardIndex: fn(),
  addSwipeToHistory: fn(),
  setIsAnimating: fn(),
  isAnimating: false,
  setNoMoreCards: fn(),
  sendSwipeEvent: fn(),
  sendImpressionEvent: fn(),
  startCardImpression: fn(),
  historyUIConfig: baseFinderUIConfig.history,
  filtersUIConfig: baseFinderUIConfig.filters,
  volumeControlUIConfig: baseFinderUIConfig.volumeControl,
  cardsCounterUIConfig: baseFinderUIConfig.cardsCounter,
  navigationUIConfig: baseFinderUIConfig.navigation,
  summaryUIConfig: baseFinderUIConfig.summary,
  logoUIConfig: baseFinderUIConfig.logo,
  buttonStyle: 'vertical-emojis',
  maxVisibleCards: 2,
  initialMuted: true,
  onCardSwiped: fn(),
  onAllCardsSwiped: fn(),
  onOpenHistory: fn(),
  onHistoryCardClick: fn(),
  onFilterChange: fn(),
};

const meta: Meta<typeof InteractiveFeed> = {
  title: 'Containers/InteractiveFeed',
  component: InteractiveFeed,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  render: (args) => <StoryShell {...args} />,
};

export default meta;
type Story = StoryObj<typeof InteractiveFeed>;

export const Default: Story = { args: baseArgs };

export const SideEmojisButtons: Story = {
  args: { ...baseArgs, buttonStyle: 'side-emojis' },
};

export const SideArrowsButtons: Story = {
  args: { ...baseArgs, buttonStyle: 'side-arrows' },
};

export const WithoutHistory: Story = {
  args: {
    ...baseArgs,
    finderUiConfig: {
      ...baseFinderUIConfig,
      history: { ...baseFinderUIConfig.history, enabled: false },
    },
    historyUIConfig: { ...baseFinderUIConfig.history, enabled: false },
  },
};

export const WithoutVolumeControl: Story = {
  args: {
    ...baseArgs,
    finderUiConfig: {
      ...baseFinderUIConfig,
      volumeControl: { ...baseFinderUIConfig.volumeControl, enabled: false },
    },
    volumeControlUIConfig: { ...baseFinderUIConfig.volumeControl, enabled: false },
  },
};
