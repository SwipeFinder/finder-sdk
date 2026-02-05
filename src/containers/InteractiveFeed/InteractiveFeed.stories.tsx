import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React from 'react';
import { MainBootstrap, MainBootstrapProps } from '../MainBootstrap/MainBootstrap';
import { Card, Creation, Mode } from '../../lib/types';
import { DefaultMonitorService } from '../../services/MonitorService';
import { DefaultDataService } from '../../services/DataService';

const meta: Meta<typeof MainBootstrap> = {
  title: 'Containers/InteractiveFeed',
  component: MainBootstrap,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    logoVisible: {
      control: 'boolean',
      description: 'Logo visibility state',
    },
    logoAutoHideTimeout: {
      control: 'number',
      description: 'Logo auto-hide timeout in milliseconds (0 or undefined = no auto-hide)',
    },
    logoPositionX: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
      description: 'Horizontal position as percentage (0-100)',
    },
    logoPositionY: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
      description: 'Vertical position as percentage (0-100)',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MainBootstrap>;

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
    type: 'video',
    title: 'Card 5 - Video',
    video: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/5',
    position: 5,
  },
];

// Generate 50 video cards
const generateVideoCards = (): Card[] => {
  const videoCards: Card[] = [];
  const videoUrl = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
  const videoThumbnail = 'https://image.mux.com/x36xhzz/thumbnail.jpg';
  
  for (let i = 1; i <= 50; i++) {
    videoCards.push({
      id: `video-${i}`,
      type: 'video',
      title: `Video Card ${i}`,
      video: videoUrl,
      videoThumbnail: videoThumbnail,
      url: `https://example.com/video-${i}`,
      position: i,
    });
  }
  
  return videoCards;
};

const fiftyVideoCards = generateVideoCards();

// Default creation config
const defaultCreation: Creation = {
  _id: 'test-creation',
  name: 'Test Creative',
  type: 'default',
  defaultMode: Mode.ACTIVE,
  swipeOptions: {
    right: { enabled: true, gesture: true, label: 'LIKE' },
    left: { enabled: true, gesture: true, label: 'NOPE' },
    up: { enabled: true, gesture: true, label: 'SAVE' },
    down: { enabled: true, gesture: true, label: 'SKIP' },
  },
  enableFilters: false,
  enableLocalHistory: true,
  enableSmallEmoji: false,
  enableSwiping: true,
  swipedTooltipText: 'Swipe to continue',
  activeModeStyle: 'side-arrows',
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
  cardTitlePosition: 30,
  emojiButtonSize: 50,
  emojiButtonsVerticalPosition: 100,
  emojiButtonsHorizontalPosition: 10,
  filtersPosition: 100,
  cardButtonFontSize: 16,
  enableCardsCounter: true,
  cardsCounterPosition: 10,
  cardsCounterText: 'Card',
  endCardTitle: 'Summary',
  endCardType: 'list',
  logoUrl: 'https://picsum.photos/100/100?random=logo',
  logoSize: 100,
  logoPositionX: 15,
  logoPositionY: 15,
  texts: { _id: 'texts-1' },
  createdAt: '2023-01-01T00:00:00Z',
  updatedAt: '2023-01-01T00:00:00Z',
  __v: 0,
};

const renderContainer = (args: MainBootstrapProps) => (
  <div style={{ width: '300px', height: '600px', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
    <MainBootstrap {...args} />
  </div>
);

export const Default: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    volumeControlPosition: 'top-right',
    historyEnabled: true,
    historyButtonSize: 40,
    historyButtonColor: '#415c77',
    historyButtonBottomPosition: 20,
    historyButtonLeftPosition: 50,
    historyTooltipText: 'View your swipe history',
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const WithVolumeControl: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    volumeControlPosition: 'top-right',
    historyEnabled: false,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const WithHistoryButton: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: false,
    historyEnabled: true,
    historyButtonSize: 40,
    historyButtonColor: '#415c77',
    historyButtonBottomPosition: 20,
    historyButtonLeftPosition: 50,
    historyTooltipText: 'View your swipe history',
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const AllFeatures: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    volumeControlPosition: 'top-right',
    historyEnabled: true,
    historyButtonSize: 40,
    historyButtonColor: '#415c77',
    historyButtonBottomPosition: 20,
    historyButtonLeftPosition: 50,
    historyTooltipText: 'View your swipe history',
    historyTooltipTextSize: 12,
    historyTooltipTextColor: '#000000',
    historyTooltipBackgroundColor: '#FFFFFF',
    historyTooltipTimeout: 3000,
    initialMuted: true,
    logoVisible: true,
    logoUrl: 'https://picsum.photos/100/100?random=logo6',
    logoSize: 100,
    logoPositionX: 50,
    logoPositionY: 10,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const WithLogo: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    volumeControlPosition: 'top-right',
    historyEnabled: true,
    logoVisible: true,
    initialMuted: true,
    logoUrl: 'https://picsum.photos/100/100?random=logo6',
    logoSize: 100,
    logoPositionX: 50,
    logoPositionY: 10,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const WithLogoAutoHide: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    historyEnabled: true,
    logoAutoHideTimeout: 3000,
    logoVisible: true,
    initialMuted: true,
    logoUrl: 'https://picsum.photos/100/100?random=logo6',
    logoSize: 100,
    logoPositionX: 50,
    logoPositionY: 10,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const WithLogoHidden: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    historyEnabled: true,
    logoVisible: false,
    initialMuted: true,
    logoUrl: 'https://picsum.photos/100/100?random=logo6',
    logoSize: 100,
    logoPositionX: 15,
    logoPositionY: 15,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const VolumeControlTopLeft: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    volumeControlPosition: 'top-left',
    historyEnabled: true,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const VolumeControlBottomRight: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    volumeControlPosition: 'bottom-right',
    historyEnabled: true,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const CustomHistoryButton: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    historyEnabled: true,
    historyButtonSize: 50,
    historyButtonColor: '#ff5722',
    historyButtonBottomPosition: 30,
    historyButtonLeftPosition: 50,
    historyTooltipText: 'Check out what you liked!',
    historyTooltipTextSize: 14,
    historyTooltipTextColor: '#ffffff',
    historyTooltipBackgroundColor: '#ff5722',
    historyTooltipTimeout: 5000,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const SideEmojisButtons: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'side-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    historyEnabled: true,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const SideArrowsButtons: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'side-arrows',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    historyEnabled: true,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const ImageCardsOnly: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards.filter(card => card.type === 'image'),
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    historyEnabled: true,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const VideoCardsOnly: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards.filter(card => card.type === 'video'),
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    historyEnabled: true,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const NoVolumeControl: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: false,
    historyEnabled: true,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};

export const NoHistory: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    historyEnabled: false,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const Minimal: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: sampleCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: false,
    historyEnabled: false,
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};

export const FiftyVideoCards: Story = {
  render: renderContainer,
  args: {
    monitorService: new DefaultMonitorService(),
    dataService: new DefaultDataService(),
    initialCards: fiftyVideoCards,
    initialCreation: defaultCreation,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    volumeControlEnabled: true,
    volumeControlPosition: 'top-right',
    historyEnabled: true,
    historyButtonSize: 40,
    historyButtonColor: '#415c77',
    historyButtonBottomPosition: 20,
    historyButtonLeftPosition: 50,
    historyTooltipText: 'View your swipe history',
    initialMuted: true,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
    onOpenHistory: fn(),
  },
};
