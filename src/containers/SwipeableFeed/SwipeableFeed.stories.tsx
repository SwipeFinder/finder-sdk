import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React from 'react';
import { SwipeableFeed, SwipeableFeedProps } from './SwipeableFeed';
import { Card, Creation } from '../../lib/types';
import { AppStateProvider } from '../../contexts/AppStateContext';
import { MonitoringProvider } from '../../contexts/MonitoringContext';
import { DataProvider } from '../../contexts/DataContext';
import { DefaultMonitorService } from '../../services/MonitorService';
import { DefaultDataService } from '../../services/DataService';

const meta: Meta<typeof SwipeableFeed> = {
  title: 'Containers/SwipeableFeed',
  component: SwipeableFeed,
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
type Story = StoryObj<typeof SwipeableFeed>;

// Sample cards
const sampleCards: Card[] = [
  {
    id: '1',
    type: 'image',
    title: 'Card 1',
    image: 'https://picsum.photos/300/600?random=1',
    url: 'https://example.com/1',
    position: 1,
  },
  {
    id: '2',
    type: 'image',
    title: 'Card 2',
    image: 'https://picsum.photos/300/600?random=2',
    url: 'https://example.com/2',
    position: 2,
  },
  {
    id: '3',
    type: 'video',
    title: 'Card 3 - Video',
    video: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/3',
    position: 3,
  },
  {
    id: '4',
    type: 'image',
    title: 'Card 4',
    image: 'https://picsum.photos/300/600?random=4',
    url: 'https://example.com/4',
    position: 4,
  },
  {
    id: '5',
    type: 'image',
    title: 'Card 5',
    image: 'https://picsum.photos/300/600?random=5',
    url: 'https://example.com/5',
    position: 5,
  },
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
  enableFilters: false,
  enableLocalHistory: false,
  enableSmallEmoji: false,
  size: '300x600',
  localHistoryButtonColor: '#415c77',
  localHistoryButtonSize: 40,
  localHistoryButtonPosition: 20,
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
  filtersPosition: 100,
  cardButtonFontSize: 16,
  enableCardsCounter: true,
  cardsCounterPosition: 10,
  cardsCounterText: 'Cards left: {count}',
  endCardTitle: 'Summary',
  endCardType: 'list',
  texts: { _id: 'texts-1' },
  createdAt: '2023-01-01T00:00:00Z',
  updatedAt: '2023-01-01T00:00:00Z',
  __v: 0,
};

const renderContainer = (args: SwipeableFeedProps) => (
  <div style={{ width: '300px', height: '600px', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden' }}>
    <SwipeableFeed {...args} />
  </div>
);

export const VerticalEmojis: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    creation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    isMuted: true,
    volume: 0.5,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const SideEmojis: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    creation: defaultCreation,
    buttonStyle: 'side-emojis',
    maxVisibleCards: 2,
    isMuted: true,
    volume: 0.5,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const SideArrows: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    creation: defaultCreation,
    buttonStyle: 'side-arrows',
    maxVisibleCards: 2,
    isMuted: true,
    volume: 0.5,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const WithTooltip: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    creation: {
      ...defaultCreation,
      tooltipText: 'Swipe to explore!',
      tooltipTextColor: '#ffffff',
      tooltipBackgroundColor: '#000000',
    },
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    isMuted: true,
    volume: 0.5,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const SingleCard: Story = {
  render: renderContainer,
  args: {
    cards: [sampleCards[0]],
    creation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 1,
    isMuted: true,
    volume: 0.5,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const EmptyCards: Story = {
  render: renderContainer,
  args: {
    cards: [],
    creation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    isMuted: true,
    volume: 0.5,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const PartialSwipeOptions: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    creation: {
      ...defaultCreation,
      swipeOptions: {
        right: { enabled: true, gesture: true, label: 'LIKE' },
        left: { enabled: true, gesture: true, label: 'NOPE' },
        up: { enabled: false, gesture: false, label: 'SAVE' },
        down: { enabled: false, gesture: false, label: 'SKIP' },
      },
    },
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    isMuted: true,
    volume: 0.5,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const CustomMaxVisibleCards: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    creation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 3,
    isMuted: true,
    volume: 0.5,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const UnmutedVideo: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    creation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    isMuted: false,
    volume: 0.8,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};
