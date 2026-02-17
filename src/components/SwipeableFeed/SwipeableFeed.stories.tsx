import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React, { useState } from 'react';
import { SwipeableFeed, SwipeableFeedProps } from './SwipeableFeed';
import { Card } from '../../types/card';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import { SwipeDirection } from '../../types/swipe';

// Wrapper component to manage state and provide all required props
const SwipeableFeedWrapper: React.FC<Omit<SwipeableFeedProps, 'currentCardIndex' | 'setCurrentCardIndex' | 'addSwipeToHistory' | 'setIsAnimating' | 'isAnimating' | 'setNoMoreCards' | 'sendSwipeEvent' | 'sendImpressionEvent' | 'startCardImpression'>> = (props) => {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Mock callbacks - these are just for Storybook, so we can use simple functions
  const addSwipeToHistory = React.useCallback((direction: SwipeDirection, card: Card) => {
    console.log('Swipe added to history:', direction, card.id);
  }, []);

  const sendSwipeEvent = React.useCallback((cardId: string, direction: string) => {
    console.log('Swipe event:', cardId, direction);
  }, []);

  const sendImpressionEvent = React.useCallback((cardId: string) => {
    console.log('Impression event:', cardId);
  }, []);

  const startCardImpression = React.useCallback((cardId: string) => {
    console.log('Start card impression:', cardId);
  }, []);

  const setNoMoreCards = React.useCallback((value: boolean) => {
    console.log('No more cards:', value);
  }, []);

  return (
    <SwipeableFeed
      {...props}
      currentCardIndex={currentCardIndex}
      setCurrentCardIndex={setCurrentCardIndex}
      addSwipeToHistory={addSwipeToHistory}
      setIsAnimating={setIsAnimating}
      isAnimating={isAnimating}
      setNoMoreCards={setNoMoreCards}
      sendSwipeEvent={sendSwipeEvent}
      sendImpressionEvent={sendImpressionEvent}
      startCardImpression={startCardImpression}
    />
  );
};

const meta: Meta<typeof SwipeableFeed> = {
  title: 'Components/SwipeableFeed',
  component: SwipeableFeed,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof SwipeableFeed>;

// Sample cards
const sampleCards: Card[] = [
  {
    id: '1',
    type: 'image',
    title: 'Card 1',
    imageUrl: 'https://picsum.photos/300/600?random=1',
    url: 'https://example.com/1',
    position: 1,
  },
  {
    id: '2',
    type: 'image',
    title: 'Card 2',
    imageUrl: 'https://picsum.photos/300/600?random=2',
    url: 'https://example.com/2',
    position: 2,
  },
  {
    id: '3',
    type: 'video',
    title: 'Card 3 - Video',
    videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/3',
    position: 3,
  },
  {
    id: '4',
    type: 'image',
    title: 'Card 4',
    imageUrl: 'https://picsum.photos/300/600?random=4',
    url: 'https://example.com/4',
    position: 4,
  },
  {
    id: '5',
    type: 'image',
    title: 'Card 5',
    imageUrl: 'https://picsum.photos/300/600?random=5',
    url: 'https://example.com/5',
    position: 5,
  },
];

// Default finder UI config
const defaultFinderUIConfig: FinderUIConfig = {
  initialVolume: 0.5,
  volumeControl: {
    enabled: true,
    size: 40,
    position: 'top-right',
    volumeControl: true,
  },
  summary: {
    enabled: true,
    endCardType: 'list',
    explanationVisible: false,
    explanationTexts: {},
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
    onCardClick: () => {},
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
    buttonBottomPosition: 20,
    iconSize: 16,
    textColor: '#FFFFFF',
    showIcon: true,
    drawerCloseButtonText: 'Close',
    drawerCategoriesTitle: 'Categories',
  },
  cardsCounter: {
    enabled: true,
    text: 'Card',
    textSize: 12,
    positionBottom: 20,
    positionLeft: 50,
  },
  logo: {
    enabled: true,
    url: 'https://www.example.com/logo.png',
    size: 100,
    positionY: 15,
    positionX: 15,
    autoHideTimeout: 3000,
  },
  navigation: {
    type: 'vertical-emojis',
    options: {
      right: { enabled: true, gesture: true, label: 'LIKE' },
      left: { enabled: true, gesture: true, label: 'NOPE' },
      up: { enabled: true, gesture: true, label: 'SAVE' },
      down: { enabled: true, gesture: true, label: 'SKIP' },
    },
    size: 40,
    backgroundColor: '#FFFFFF',
    textColor: '#000000',
    textSize: 12,
    buttonsSpread: 100,
    positionRight: 20,
    positionTop: 20,
  },
  navigationDemoTooltip: {
    enabled: true,
    text: 'Click Here',
    textColor: '#000000',
    textSize: 12,
    backgroundColor: '#FFFFFF',
    timeout: 3000,
    keep: false,
    bottomOffset: 10,
  },
  card: {
    title: {
      enabled: true,
      textSize: 12,
      positionBottom: 10,
    },
    gradient: {
      type: 'bottom',
      color: '#000000',
    },
  },
};

const renderContainer = (args: SwipeableFeedProps) => (
  <div style={{ width: '300px', height: '600px', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden' }}>
    <SwipeableFeedWrapper {...args} />
  </div>
);

export const VerticalEmojis: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    finderUiConfig: defaultFinderUIConfig,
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
    finderUiConfig: {
      ...defaultFinderUIConfig,
      navigation: {
        ...defaultFinderUIConfig.navigation,
        type: 'side-emojis',
      },
    },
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
    finderUiConfig: {
      ...defaultFinderUIConfig,
      navigation: {
        ...defaultFinderUIConfig.navigation,
        type: 'side-arrows',
      },
    },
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
    finderUiConfig: {
      ...defaultFinderUIConfig,
      navigationDemoTooltip: {
        ...defaultFinderUIConfig.navigationDemoTooltip,
        text: 'Swipe to explore!',
        textColor: '#ffffff',
        backgroundColor: '#000000',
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

export const SingleCard: Story = {
  render: renderContainer,
  args: {
    cards: [sampleCards[0]],
    finderUiConfig: defaultFinderUIConfig,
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
    finderUiConfig: defaultFinderUIConfig,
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
    finderUiConfig: {
      ...defaultFinderUIConfig,
      navigation: {
        ...defaultFinderUIConfig.navigation,
        options: {
          right: { enabled: true, gesture: true, label: 'LIKE' },
          left: { enabled: true, gesture: true, label: 'NOPE' },
          up: { enabled: false, gesture: false, label: 'SAVE' },
          down: { enabled: false, gesture: false, label: 'SKIP' },
        },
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
    finderUiConfig: defaultFinderUIConfig,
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
    finderUiConfig: defaultFinderUIConfig,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    isMuted: false,
    volume: 0.8,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};
