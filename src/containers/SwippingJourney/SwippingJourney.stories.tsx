import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React from 'react';
import { SwippingJourney, SwippingJourneyProps } from './SwippingJourney';
import { Card } from '../../types/card';
import { Category } from '../../types/category';
import { AppStateProvider } from '../../contexts/AppStateContext';
import { MonitoringProvider } from '../../contexts/MonitoringContext';
import { DataProvider } from '../../contexts/DataContext';
import { UIProvider } from '../../contexts/UIContext';
import { MonitorService } from '../../services/MonitorService';
import { DataService } from '../../services/DataService';
import { FinderUIConfig } from '../../types/FeedUIConfig';

const meta: Meta<typeof SwippingJourney> = {
  title: 'Containers/SwippingJourney',
  component: SwippingJourney,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      const monitorService = new StoryMonitorService();
      const dataService = new StoryDataService();

      return (
        <DataProvider
          dataService={dataService}
          finderId="storybook-finder"
          backendUrl="https://api.example.com"
          initialCards={sampleCards}
          initialFinder={sampleFinder}
          initialCategories={sampleCategories}
        >
          <AppStateProvider>
            <UIProvider>
              <MonitoringProvider monitorService={monitorService} finderId="storybook-finder">
                <Story />
              </MonitoringProvider>
            </UIProvider>
          </AppStateProvider>
        </DataProvider>
      );
    },
  ],
};

export default meta;
type Story = StoryObj<typeof SwippingJourney>;

// Sample cards
const sampleCards: Card[] = [
  {
    id: '1',
    type: 'image',
    title: 'Card 1 - Category A',
    imageUrl: 'https://picsum.photos/300/600?random=1',
    url: 'https://example.com/1',
    position: 1,
    categoryIds: ['category-a'],
  },
  {
    id: '2',
    type: 'image',
    title: 'Card 2 - Category B',
    imageUrl: 'https://picsum.photos/300/600?random=2',
    url: 'https://example.com/2',
    position: 2,
    categoryIds: ['category-b'],
  },
  {
    id: '3',
    type: 'video',
    title: 'Card 3 - Video - Category A',
    videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/3',
    position: 3,
    categoryIds: ['category-a'],
  },
  {
    id: '4',
    type: 'image',
    title: 'Card 4 - Category C',
    imageUrl: 'https://picsum.photos/300/600?random=4',
    url: 'https://example.com/4',
    position: 4,
    categoryIds: ['category-c'],
  },
  {
    id: '5',
    type: 'video',
    title: 'Card 5 - Video - Category B',
    videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/5',
    position: 5,
    categoryIds: ['category-b'],
  },
];

const sampleCategories: Category[] = [
  { id: 'category-a', name: 'Category A' },
  { id: 'category-b', name: 'Category B' },
  { id: 'category-c', name: 'Category C' },
];

const sampleFinder: FinderUIConfig = {
  initialVolume: 0.5,
  volumeControl: { enabled: true, size: 40, position: 'top-right', volumeControl: true },
  summary: {
    enabled: true,
    endCardType: 'list',
    explanationVisible: false,
    explanationTexts: {
      right: 'These are the cards you liked',
      left: 'These are the cards you disliked',
      up: 'These are the cards you saved',
      down: 'These are the cards you skipped',
    },
    tabsBackgroundColor: '#f0f0f0',
    tabsBorderColor: '#ccc',
    cardItemBackgroundColor: '#ffffff',
    cardItemTextColor: '#333',
    contentBackgroundColor: '#f9f9f9',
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
    buttonText: 'Filter Cards',
    buttonColor: '#28a745',
    buttonLeftPosition: 50,
    buttonBottomPosition: 12,
    iconSize: 16,
    textColor: '#FFFFFF',
    showIcon: true,
    drawerCloseButtonText: 'Done',
    drawerCategoriesTitle: 'Card Categories',
  },
  cardsCounter: {
    enabled: true,
    text: 'Card',
    textSize: 12,
    positionBottom: 95,
    positionLeft: 5,
  },
  logo: {
    enabled: false,
    url: '',
    size: 60,
    positionX: 15,
    positionY: 15,
    autoHideTimeout: 0,
  },
  navigation: {
    type: 'vertical-emojis',
    options: {
      right: { enabled: true, gesture: true, label: 'LIKE' },
      left: { enabled: true, gesture: true, label: 'NOPE' },
      up: { enabled: true, gesture: true, label: 'SAVE' },
      down: { enabled: true, gesture: true, label: 'SKIP' },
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
    title: { enabled: true, textSize: 24, positionBottom: 30 },
    gradient: {
      type: 'bottom',
      color: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)',
    },
  },
};

class StoryDataService extends DataService {
  override async loadFinderFromApi() {
    return {
      finder: sampleFinder,
      cards: sampleCards,
      categories: sampleCategories,
    };
  }
}

class StoryMonitorService extends MonitorService {
  override sendEvent(): void {
    // no-op in Storybook
  }
}

const renderContainer = (args: SwippingJourneyProps) => (
  <div style={{ width: '300px', height: '600px', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
    <SwippingJourney {...args} />
  </div>
);

export const Default: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: sampleFinder,
    summaryEnabled: true,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const SummaryDisabled: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: sampleFinder,
    summaryEnabled: false,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const GridSummary: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: {
      ...sampleFinder,
      summary: {
        ...sampleFinder.summary,
        endCardType: 'grid',
      },
    },
    summaryEnabled: true,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const WithExplanations: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: {
      ...sampleFinder,
      summary: {
        ...sampleFinder.summary,
        explanationVisible: true,
      },
    },
    summaryEnabled: true,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const CustomSummaryColors: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: {
      ...sampleFinder,
      summary: {
        ...sampleFinder.summary,
        tabsBackgroundColor: '#e3f2fd',
        tabsBorderColor: '#90caf9',
        cardItemBackgroundColor: '#fce4ec',
        cardItemTextColor: '#880e4f',
        contentBackgroundColor: '#f3e5f5',
      },
    },
    summaryEnabled: true,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};
