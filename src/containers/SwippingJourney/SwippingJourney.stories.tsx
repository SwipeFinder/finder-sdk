import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React from 'react';
import { SwippingJourney, SwippingJourneyProps } from './SwippingJourney';
import { Card, Creation, Category } from '../../lib/types';
import { AppStateProvider } from '../../contexts/AppStateContext';
import { MonitoringProvider } from '../../contexts/MonitoringContext';
import { DataProvider } from '../../contexts/DataContext';
import { DefaultMonitorService } from '../../services/MonitorService';
import { DefaultDataService } from '../../services/DataService';

const meta: Meta<typeof SwippingJourney> = {
  title: 'Containers/SwippingJourney',
  component: SwippingJourney,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      const monitorService = new DefaultMonitorService();
      const dataService = new DefaultDataService();

      return (
        <DataProvider dataService={dataService} creationId={null}>
          <AppStateProvider>
            <MonitoringProvider
              monitorService={monitorService}
              campaignId="test-campaign"
              creationId="test-creation"
            >
              <Story />
            </MonitoringProvider>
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
    image: 'https://picsum.photos/300/600?random=1',
    url: 'https://example.com/1',
    position: 1,
    categoryId: 'category-a',
  },
  {
    id: '2',
    type: 'image',
    title: 'Card 2 - Category B',
    image: 'https://picsum.photos/300/600?random=2',
    url: 'https://example.com/2',
    position: 2,
    categoryId: 'category-b',
  },
  {
    id: '3',
    type: 'video',
    title: 'Card 3 - Video - Category A',
    video: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/3',
    position: 3,
    categoryId: 'category-a',
  },
  {
    id: '4',
    type: 'image',
    title: 'Card 4 - Category C',
    image: 'https://picsum.photos/300/600?random=4',
    url: 'https://example.com/4',
    position: 4,
    categoryId: 'category-c',
  },
  {
    id: '5',
    type: 'video',
    title: 'Card 5 - Video - Category B',
    video: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/5',
    position: 5,
    categoryId: 'category-b',
  },
];

const sampleCategories: Category[] = [
  { _id: 'category-a', name: 'Category A' },
  { _id: 'category-b', name: 'Category B' },
  { _id: 'category-c', name: 'Category C' },
];

// Default creation config
const defaultCreation: Creation = {
  _id: 'test-creation',
  name: 'Test Creative',
  type: 'default',
  defaultMode: 'active',
  swipeOptions: {
    right: { enabled: true, gesture: true, label: 'LIKE' },
    left: { enabled: true, gesture: true, label: 'NOPE' },
    up: { enabled: true, gesture: true, label: 'SAVE' },
    down: { enabled: true, gesture: true, label: 'SKIP' },
  },
  enableFilters: true,
  filtersButtonText: 'Filter Cards',
  filtersCategoriesTitle: 'Card Categories',
  filtersButtonColor: '#28a745',
  filtersPosition: 120,
  filtersCloseButtonText: 'Done',
  categories: sampleCategories,
  enableLocalHistory: true,
  enableSmallEmoji: false,
  size: '300x600',
  localHistoryButtonColor: '#415c77',
  localHistoryButtonSize: 40,
  localHistoryButtonPosition: 20,
  localHistoryTooltipText: 'View your swipe history',
  tooltipTextColor: '#000000',
  innerGradient: 'bottom',
  innerGradientColor: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)',
  cardButtonPosition: 10,
  cardButtonBackgroundColor: '#007bff',
  cardButtonBackgroundColorTransition: 'background-color 0.3s ease',
  cardButtonTextColor: '#ffffff',
  summaryTabsBackgroundColor: '#f0f0f0',
  summaryTabsBorderColor: '#ccc',
  summaryCardItemBackgroundColor: '#ffffff',
  summaryCardItemTextColor: '#333',
  summaryContentBackgroundColor: '#f9f9f9',
  cardTitleSize: 24,
  cardTitlePosition: 20,
  emojiButtonSize: 50,
  emojiButtonsVerticalPosition: 100,
  emojiButtonsHorizontalPosition: 10,
  cardButtonFontSize: 16,
  enableCardsCounter: true,
  cardsCounterPosition: 10,
  cardsCounterText: 'Cards left: {count}',
  endCardTitle: 'Summary',
  endCardType: 'list',
  summaryTabExplainationVisible: false,
  summaryTabOptionRightExplainationText: 'These are the cards you liked',
  summaryTabOptionLeftExplainationText: 'These are the cards you disliked',
  summaryTabOptionUpExplainationText: 'These are the cards you saved',
  summaryTabOptionDownExplainationText: 'These are the cards you skipped',
  texts: { _id: 'texts-1' },
  createdAt: '2023-01-01T00:00:00Z',
  updatedAt: '2023-01-01T00:00:00Z',
  __v: 0,
};

const renderContainer = (args: SwippingJourneyProps) => (
  <div style={{ width: '300px', height: '600px', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
    <SwippingJourney {...args} />
  </div>
);

export const Default: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    categories: sampleCategories,
    creation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    summaryEnabled: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const SummaryDisabled: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    categories: sampleCategories,
    creation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    summaryEnabled: false,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const GridSummary: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    categories: sampleCategories,
    creation: {
      ...defaultCreation,
      endCardType: 'grid',
    },
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    summaryEnabled: true,
    summaryEndCardType: 'grid',
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const WithExplanations: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    categories: sampleCategories,
    creation: {
      ...defaultCreation,
      summaryTabExplainationVisible: true,
    },
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    summaryEnabled: true,
    summaryExplanationVisible: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const CustomSummaryColors: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    categories: sampleCategories,
    creation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    summaryEnabled: true,
    summaryTabsBackgroundColor: '#e3f2fd',
    summaryTabsBorderColor: '#90caf9',
    summaryCardItemBackgroundColor: '#fce4ec',
    summaryCardItemTextColor: '#880e4f',
    summaryContentBackgroundColor: '#f3e5f5',
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};
