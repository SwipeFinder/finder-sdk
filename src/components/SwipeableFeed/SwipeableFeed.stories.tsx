import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import React, { useState } from 'react';
import { SwipeableFeed, SwipeableFeedProps } from './SwipeableFeed';
import { Card } from '../../types/card';
import { SwipeDirection } from '../../types/swipe';
import { sampleCards, defaultFeedUIConfig } from '../../../storybook/fixtures';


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

const renderContainer = (args: SwipeableFeedProps) => (
  <div style={{ width: '300px', height: '600px', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden' }}>
    <SwipeableFeedWrapper {...args} />
  </div>
);

export const VerticalEmojis: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    finderUiConfig: defaultFeedUIConfig,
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
      ...defaultFeedUIConfig,
      navigation: {
        ...defaultFeedUIConfig.navigation,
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
      ...defaultFeedUIConfig,
      navigation: {
        ...defaultFeedUIConfig.navigation,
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

export const NoButtons: Story = {
  render: renderContainer,
  args: {
    cards: sampleCards,
    finderUiConfig: {
      ...defaultFeedUIConfig,
      navigation: {
        ...defaultFeedUIConfig.navigation,
        type: 'none',
      },
    },
    buttonStyle: 'none',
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
      ...defaultFeedUIConfig,
      navigationDemoTooltip: {
        ...defaultFeedUIConfig.navigationDemoTooltip,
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
    finderUiConfig: defaultFeedUIConfig,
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
    finderUiConfig: defaultFeedUIConfig,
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
      ...defaultFeedUIConfig,
      navigation: {
        ...defaultFeedUIConfig.navigation,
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
    finderUiConfig: defaultFeedUIConfig,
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
    finderUiConfig: defaultFeedUIConfig,
    buttonStyle: 'vertical-emojis',
    maxVisibleCards: 2,
    isMuted: false,
    volume: 0.8,
    onCardSwiped: fn(),
    onAllCardsSwiped: fn(),
  },
};
